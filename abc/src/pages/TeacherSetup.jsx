import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { Icon } from "../components/Icons.jsx";
import { classLabel } from "../utils/format.js";

function strength(p) {
  let s = 0;
  if (p.length >= 6) s++;
  if (p.length >= 10) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

export default function TeacherSetup() {
  const { t, lang, classes, classesLoading, refreshClasses } = useApp();
  const [classId, setClassId] = useState("1");

  const cls = useMemo(
    () => classes.find((c) => String(c.classId) === classId),
    [classes, classId]
  );
  const hasPassword = !!cls?.hasPassword;

  const [nameEn, setNameEn] = useState("");
  const [nameTa, setNameTa] = useState("");
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setNameEn(cls?.teacherName?.en || "");
    setNameTa(cls?.teacherName?.ta || "");
    setCurPwd(""); setNewPwd(""); setConfirmPwd("");
    setMsg({ type: "", text: "" });
  }, [cls?.teacherName?.en, cls?.teacherName?.ta]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    if (hasPassword && !curPwd) return setMsg({ type: "error", text: t("currentPasswordWrong") });
    if (newPwd && newPwd.length < 6) return setMsg({ type: "error", text: t("passwordTooShort") });
    if (newPwd && !/[a-zA-Z]/.test(newPwd)) return setMsg({ type: "error", text: t("passwordNeedsLetter") });
    if (newPwd && !/[0-9]/.test(newPwd)) return setMsg({ type: "error", text: t("passwordNeedsDigit") });
    if (newPwd && newPwd !== confirmPwd) return setMsg({ type: "error", text: t("passwordMismatch") });

    setBusy(true);
    try {
      await api.updateTeacher(Number(classId), {
        name: { en: nameEn.trim(), ta: nameTa.trim() },
        currentPassword: curPwd || undefined,
        newPassword: newPwd || undefined,
      });
      await refreshClasses();
      setCurPwd(""); setNewPwd(""); setConfirmPwd("");
      setMsg({ type: "success", text: t("passwordSaved") });
    } catch (err) {
      setMsg({
        type: "error",
        text: err.status === 401 ? t("currentPasswordWrong") : err.message || "Error",
      });
    } finally {
      setBusy(false);
    }
  };

  const s = strength(newPwd);
  const strengthColor = s < 2 ? "bg-rose-500" : s < 4 ? "bg-amber-500" : "bg-emerald-500";
  const strengthLabel = s < 2 ? t("weak") : s < 4 ? t("ok") : t("strong");

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t("setupTitle")}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t("setupSubtitle")}</p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
      >
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
        {t("defaultNote")}
      </motion.div>

      <form onSubmit={submit} className="mt-5 space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-400">
            {t("selectClass")}
          </label>
          <select value={classId} onChange={(e) => setClassId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-950">
            {(classesLoading ? [] : classes).map((c) => (
              <option key={c.classId} value={String(c.classId)}>
                {classLabel(c.classId, lang)}
              </option>
            ))}
            {classesLoading && <option>Loading…</option>}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("teacherNameEn")}>
            <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="input" />
          </Field>
          <Field label={t("teacherNameTa")}>
            <input value={nameTa} onChange={(e) => setNameTa(e.target.value)} className="input" />
          </Field>
        </div>

        <AnimatePresence>
          {hasPassword && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <Field label={t("currentPassword")}>
                <input type="password" value={curPwd} onChange={(e) => setCurPwd(e.target.value)} className="input" />
              </Field>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("newPassword")}>
            <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className="input" />
          </Field>
          <Field label={t("confirmPassword")}>
            <input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} className="input" />
          </Field>
        </div>

        <AnimatePresence>
          {newPwd && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-1 overflow-hidden"
            >
              <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <motion.div
                  className={`h-full ${strengthColor}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(s / 5) * 100}%` }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t("passwordStrength")}: {strengthLabel}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {msg.text && (
            <motion.p
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
                msg.type === "success"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
              }`}
            >
              <Icon name={msg.type === "success" ? "check" : "alert"} className="h-3.5 w-3.5" />
              {msg.text}
            </motion.p>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          disabled={busy}
          whileTap={{ scale: 0.98 }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-700 disabled:opacity-60"
        >
          <Icon name="save" className="h-4 w-4" />
          {busy ? "…" : t("savePassword")}
        </motion.button>
      </form>

      <style>{`
        .input { width:100%; border-radius:.75rem; border:1px solid rgb(203 213 225); background:#fff; padding:.625rem .875rem; font-size:.875rem; outline:none; transition:all .15s; }
        .input:focus { border-color:rgb(99 102 241); box-shadow:0 0 0 3px rgb(99 102 241/.25); }
        .dark .input { border-color:rgb(51 65 85); background:rgb(2 6 23); color:#fff; }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}