import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { Icon } from "../components/Icons.jsx";
import Modal from "../components/Modal.jsx";
import CountUp from "../components/CountUp.jsx";
import Avatar from "../components/Avatar.jsx";
import { classLabel, prettyDate, todayISO } from "../utils/format.js";
import { exportSheets } from "../utils/excel.js";

export default function ClassAttendance() {
  const { classId } = useParams();
  const navigate = useNavigate();
  const {
    t,
    lang,
    classes,
    getTeacherToken,
    isUnlocked,
    clearTeacherToken,
  } = useApp();

  const std = Number(classId);
  const cls = classes.find((c) => String(c.classId) === classId);
  const teacherName = cls?.teacherName?.[lang] || "—";
  const teacherPhoto = cls?.teacherPhoto || "";

  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(todayISO());
  const [draft, setDraft] = useState({});
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [loadError, setLoadError] = useState("");
  const toastTimer = useRef(null);
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState(null);

  const token = getTeacherToken(classId);
  const unlocked = isUnlocked(classId);

  // Unsaved marks are kept in this tab, so a logout or refresh never loses them.
  const draftKey = `draft:${classId}:${date}`;

  useEffect(() => {
    if (!unlocked) return;
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    setStudents([]);
    setDraft({});
    setDirty(false);
    api
      .getAttendance(date, classId, token)
      .then(({ students, records }) => {
        if (cancelled) return;
        let kept = null;
        try {
          kept = JSON.parse(sessionStorage.getItem(`draft:${classId}:${date}`));
        } catch {
          /* ignore a corrupt draft */
        }
        setStudents(students);
        setDraft(kept || records || {});
        setDirty(!!kept);
      })
      .catch((err) => !cancelled && setLoadError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // token is left out on purpose: a silent refresh must not reload over edits
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, date, unlocked]);

  useEffect(() => {
    if (dirty) sessionStorage.setItem(draftKey, JSON.stringify(draft));
  }, [dirty, draft, draftKey]);

  const counts = useMemo(() => {
    let present = 0,
      absent = 0,
      notMarked = 0;
    students.forEach((s) => {
      const st = draft[s._id]?.status;
      if (st === "present") present++;
      else if (st === "absent") absent++;
      else notMarked++;
    });
    return { present, absent, notMarked, total: students.length };
  }, [draft, students]);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2200);
  };

  const setStatus = (sid, status) => {
    setDraft((prev) => {
      const cur = prev[sid] || {};
      const next = cur.status === status ? null : status;
      return { ...prev, [sid]: { ...cur, status: next } };
    });
    setDirty(true);
  };

  const setRemarks = (sid, remarks) => {
    setDraft((prev) => ({
      ...prev,
      [sid]: { ...(prev[sid] || {}), remarks },
    }));
    setDirty(true);
  };

  const markAll = (status) => {
    const next = {};
    students.forEach((s) => {
      next[s._id] = { ...(draft[s._id] || {}), status };
    });
    setDraft(next);
    setDirty(true);
  };

  const clearAll = () => {
    setDraft({});
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.saveAttendance(date, classId, draft, token);
      sessionStorage.removeItem(draftKey);
      setDirty(false);
      showToast(t("saved"));
    } catch (err) {
      showToast(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const rows = [
      [`${classLabel(std, lang)} — ${prettyDate(date, lang)}`],
      [],
      [t("rollNo"), t("student"), t("status"), t("remarks")],
      ...students.map((s) => [
        s.roll,
        s.name[lang],
        draft[s._id]?.status ? t(draft[s._id].status) : t("notMarked"),
        draft[s._id]?.remarks || "",
      ]),
    ];
    exportSheets(`attendance-${classId}-${date}.xlsx`, [
      { name: classLabel(std, lang), rows },
    ]);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.en.toLowerCase().includes(q) ||
        s.name.ta.includes(q) ||
        String(s.roll) === q
    );
  }, [students, query]);

  const detailList = useMemo(() => {
    if (!detail) return [];
    return students.filter((s) => {
      const st = draft[s._id]?.status;
      if (detail === "notMarked") return !st;
      return st === detail;
    });
  }, [detail, students, draft]);

  // The class page is the single entrance (teacher photo + password).
  if (!unlocked) return <Navigate to={`/class/${classId}`} replace />;

  const statCards = [
    {
      key: "present",
      value: counts.present,
      icon: "check",
      ring: "border-emerald-300 dark:border-emerald-500/40",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
      text: "text-emerald-700 dark:text-emerald-400",
      active: "ring-2 ring-emerald-500",
    },
    {
      key: "absent",
      value: counts.absent,
      icon: "close",
      ring: "border-rose-300 dark:border-rose-500/40",
      bg: "bg-rose-50 dark:bg-rose-500/10",
      text: "text-rose-700 dark:text-rose-400",
      active: "ring-2 ring-rose-500",
    },
    {
      key: "notMarked",
      value: counts.notMarked,
      icon: "info",
      ring: "border-slate-300 dark:border-slate-700",
      bg: "bg-slate-100 dark:bg-slate-800",
      text: "text-slate-600 dark:text-slate-300",
      active: "ring-2 ring-slate-500",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-32 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <Avatar
            name={teacherName}
            photo={teacherPhoto}
            size="lg"
            ring
          />
          <div className="min-w-0">
            <Link
              to={`/class/${classId}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400"
            >
              <Icon name="arrow-left" className="h-3.5 w-3.5" />
              {t("backToClasses")}
            </Link>
            <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
              {classLabel(std, lang)}
            </h1>
            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Icon name="user" className="h-3.5 w-3.5" />
              {teacherName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-900"
          />
          <motion.button
            onClick={() => {
              clearTeacherToken(classId);
              navigate("/attendance");
            }}
            whileTap={{ scale: 0.9 }}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-slate-800"
            title={t("lockExit")}
          >
            <Icon name="lock" className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {loadError && (
        <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
          {loadError}
        </p>
      )}

      {/* Stats */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <Icon name="users" className="h-3.5 w-3.5" />
            {t("totalStudents")}
          </p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">
            <CountUp value={counts.total} />
          </p>
        </div>
        {statCards.map((c) => (
          <motion.button
            key={c.key}
            whileTap={{ scale: 0.97 }}
            whileHover={{ y: -2 }}
            onClick={() => setDetail(c.key)}
            className={`rounded-2xl border p-3.5 text-left transition-colors hover:shadow-lg hover:shadow-slate-900/5 ${c.ring} ${c.bg} ${detail === c.key ? c.active : ""}`}
          >
            <p
              className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide ${c.text}`}
            >
              <Icon name={c.icon} className="h-3.5 w-3.5" />
              {t(c.key)}
            </p>
            <p className={`mt-1 text-2xl font-extrabold tabular-nums ${c.text}`}>
              <CountUp value={c.value} />
            </p>
          </motion.button>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => markAll("present")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 transition-colors hover:bg-emerald-700"
        >
          <Icon name="check" className="h-3.5 w-3.5" />
          {t("markAllPresent")}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={clearAll}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Icon name="close" className="h-3.5 w-3.5" />
          {t("clearAll")}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Icon name="download" className="h-3.5 w-3.5" />
          {t("exportExcel")}
        </motion.button>
      </div>

      <div className="relative mt-4">
        <Icon
          name="search"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {loading ? (
        <ul className="mt-4 space-y-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <li
              key={n}
              className="h-16 animate-shimmer rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </ul>
      ) : (
        <motion.ul
          className="mt-4 space-y-2"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.03 } },
          }}
        >
          {filtered.map((s) => {
            const status = draft[s._id]?.status;
            return (
              <motion.li
                key={s._id}
                variants={{
                  hidden: { opacity: 0, x: -12 },
                  show: { opacity: 1, x: 0 },
                }}
                className="rounded-2xl border border-slate-200 bg-white p-3 transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-3.5"
              >
                <div className="flex items-center gap-3">
                  {/* Avatar with roll badge */}
                  <div className="relative shrink-0">
                    <Avatar
                      name={s.name[lang]}
                      photo={s.photo?.url || ""}
                      size="md"
                    />
                    <span className="absolute -bottom-1 -right-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-white px-1 text-[9px] font-extrabold text-slate-600 shadow dark:bg-slate-800 dark:text-slate-300">
                      {s.roll}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{s.name[lang]}</p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {s.name[lang === "ta" ? "en" : "ta"]}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setStatus(s._id, "present")}
                      className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-extrabold transition-colors ${
                        status === "present"
                          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                          : "bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-emerald-500/15"
                      }`}
                    >
                      P
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setStatus(s._id, "absent")}
                      className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-extrabold transition-colors ${
                        status === "absent"
                          ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                          : "bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-rose-500/15"
                      }`}
                    >
                      A
                    </motion.button>
                  </div>
                </div>

                <AnimatePresence>
                  {status && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <input
                        value={draft[s._id]?.remarks || ""}
                        onChange={(e) => setRemarks(s._id, e.target.value)}
                        placeholder={t("remarksPlaceholder")}
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:focus:bg-slate-950"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
          {filtered.length === 0 && (
            <li className="rounded-2xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-400 dark:border-slate-700">
              {t("noStudents")}
            </li>
          )}
        </motion.ul>
      )}

      {/* Fixed save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-xl transition-colors dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <p className="hidden text-xs font-medium text-slate-500 dark:text-slate-400 sm:block">
            {prettyDate(date, lang)} · {counts.present} {t("present")} ·{" "}
            {counts.absent} {t("absent")}
          </p>
          <motion.button
            onClick={handleSave}
            disabled={!dirty || saving || loading}
            whileTap={{ scale: 0.97 }}
            animate={
              dirty
                ? {
                    boxShadow: [
                      "0 0 0 0 rgba(99,102,241,0.5)",
                      "0 0 0 8px rgba(99,102,241,0)",
                    ],
                  }
                : {}
            }
            transition={dirty ? { duration: 1.5, repeat: Infinity } : {}}
            className="ml-auto inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="save" className="h-4 w-4" />
            {saving ? t("loading") : t("saveAttendance")}
          </motion.button>
        </div>
      </div>

      {/* Detail modal */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={
          detail === "present"
            ? t("presentList")
            : detail === "absent"
            ? t("absentList")
            : t("unmarkedList")
        }
        subtitle={`${classLabel(std, lang)} · ${prettyDate(date, lang)}`}
      >
        {detailList.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            {t("noStudents")}
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {detailList.map((s) => (
              <li key={s._id} className="flex items-start gap-3 py-2.5">
                <div className="relative shrink-0">
                  <Avatar
                    name={s.name[lang]}
                    photo={s.photo?.url || ""}
                    size="md"
                  />
                  <span className="absolute -bottom-1 -right-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-white px-0.5 text-[8px] font-extrabold text-slate-600 shadow dark:bg-slate-800 dark:text-slate-300">
                    {s.roll}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{s.name[lang]}</p>
                  {draft[s._id]?.remarks && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {draft[s._id].remarks}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}