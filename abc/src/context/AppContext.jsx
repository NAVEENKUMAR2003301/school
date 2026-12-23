import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { dict } from "../i18n/dict.js";
import { api } from "../api/index.js";
import { setRefresher } from "../api/client.js";

const AppContext = createContext(null);

const getJSON = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
};

export function AppProvider({ children }) {
  // ── Theme (respect OS preference on first visit) ──────────
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return "light";
  });

  // ── Language ──────────────────────────────────────────────
  const [lang, setLang] = useState(
    () => localStorage.getItem("lang") || "ta"
  );

  // ── Auth tokens ───────────────────────────────────────────
  const [teacherTokens, setTeacherTokens] = useState(() =>
    getJSON("teacherTokens", {})
  );
  const [teacherRefresh, setTeacherRefresh] = useState(() =>
    getJSON("teacherRefresh", {})
  );
  const [hmToken, setHmToken] = useState(
    () => localStorage.getItem("hmToken") || null
  );
  const [hmRefresh, setHmRefresh] = useState(
    () => localStorage.getItem("hmRefresh") || null
  );

  // ── Classes (from API) ────────────────────────────────────
  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(true);

  const refreshClasses = useCallback(async () => {
    try {
      setClassesLoading(true);
      const data = await api.listClasses();
      setClasses(data);
    } catch (err) {
      console.error("Failed to load classes:", err);
    } finally {
      setClassesLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshClasses();
  }, [refreshClasses]);

  // ── Persist theme ─────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  // ── Persist language ──────────────────────────────────────
  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // ── Persist tokens ────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem("teacherTokens", JSON.stringify(teacherTokens));
  }, [teacherTokens]);

  useEffect(() => {
    localStorage.setItem("teacherRefresh", JSON.stringify(teacherRefresh));
  }, [teacherRefresh]);

  useEffect(() => {
    if (hmToken) localStorage.setItem("hmToken", hmToken);
    else localStorage.removeItem("hmToken");
  }, [hmToken]);

  useEffect(() => {
    if (hmRefresh) localStorage.setItem("hmRefresh", hmRefresh);
    else localStorage.removeItem("hmRefresh");
  }, [hmRefresh]);

  // ── Translation helper with {{var}} interpolation ─────────
  const t = useCallback(
    (key, vars) => {
      let s = dict[lang]?.[key] ?? dict.en[key] ?? key;
      if (vars && typeof s === "string") {
        for (const [k, v] of Object.entries(vars)) {
          s = s.replaceAll(`{{${k}}}`, String(v));
        }
      }
      return s;
    },
    [lang]
  );

  // ── Theme / language toggles ──────────────────────────────
  const toggleTheme = useCallback(
    () => setTheme((p) => (p === "dark" ? "light" : "dark")),
    []
  );
  const toggleLang = useCallback(
    () => setLang((p) => (p === "ta" ? "en" : "ta")),
    []
  );

  // ── Teacher auth helpers ──────────────────────────────────
  const setTeacherAuth = useCallback((classId, accessToken, refreshToken) => {
    setTeacherTokens((p) => ({ ...p, [classId]: accessToken }));
    if (refreshToken) {
      setTeacherRefresh((p) => ({ ...p, [classId]: refreshToken }));
    }
  }, []);

  const clearTeacherToken = useCallback((classId) => {
    setTeacherTokens((p) => {
      const c = { ...p };
      delete c[classId];
      return c;
    });
    setTeacherRefresh((p) => {
      const c = { ...p };
      delete c[classId];
      return c;
    });
  }, []);

  const getTeacherToken = useCallback(
    (classId) => teacherTokens[classId] || null,
    [teacherTokens]
  );

  const isUnlocked = useCallback(
    (classId) => !!teacherTokens[classId],
    [teacherTokens]
  );

  // ── HM auth helpers ───────────────────────────────────────
  const setHmAuth = useCallback((access, refresh) => {
    setHmToken(access);
    if (refresh) setHmRefresh(refresh);
  }, []);

  const clearHm = useCallback(() => {
    setHmToken(null);
    setHmRefresh(null);
  }, []);

  // ── Silent refresh, used by every API call ────────────────
  useEffect(() => {
    let pending = {};
    setRefresher((oldToken) => {
      let who;
      try {
        const part = oldToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        who = JSON.parse(atob(part));
      } catch {
        return null;
      }
      const classId = who.role === "teacher" ? String(who.classId) : null;
      const key = classId || "hm";
      pending[key] ||= (async () => {
        const rt = classId ? getJSON("teacherRefresh", {})[classId] : localStorage.getItem("hmRefresh");
        const logout = () => (classId ? clearTeacherToken(classId) : clearHm());
        if (!rt) {
          logout();
          return null;
        }
        try {
          const { accessToken } = await api.refresh(rt);
          if (classId) setTeacherTokens((p) => ({ ...p, [classId]: accessToken }));
          else setHmToken(accessToken);
          return accessToken;
        } catch (e) {
          if (e.status === 401) logout(); // a network blip must not log anyone out
          return null;
        }
      })().finally(() => delete pending[key]);
      return pending[key];
    });
  }, [clearTeacherToken, clearHm]);

  // ── Context value ─────────────────────────────────────────
  const value = useMemo(
    () => ({
      // i18n / theme
      theme,
      lang,
      t,
      toggleTheme,
      toggleLang,

      // classes
      classes,
      classesLoading,
      refreshClasses,

      // teacher auth
      teacherTokens,
      setTeacherAuth,
      clearTeacherToken,
      getTeacherToken,
      isUnlocked,

      // hm auth
      hmToken,
      setHmAuth,
      hmAuth: !!hmToken,
      clearHm,
    }),
    [
      theme,
      lang,
      t,
      toggleTheme,
      toggleLang,
      classes,
      classesLoading,
      refreshClasses,
      teacherTokens,
      setTeacherAuth,
      clearTeacherToken,
      getTeacherToken,
      isUnlocked,
      hmToken,
      setHmAuth,
      clearHm,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
};