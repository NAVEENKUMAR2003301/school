import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { Icon } from "./Icons.jsx";
import { classLabel } from "../utils/format.js";

export default function ClassLogin({ classId, onSuccess }) {
  const { t, lang, classes, setTeacherAuth } = useApp();
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const cls = classes.find((c) => String(c.classId) === String(classId));
  const teacherName = cls?.teacherName?.[lang] || cls?.teacherName?.en || "—";

  const submit = async (e) => {
    e.preventDefault();
    if (!pwd) return;
    setBusy(true);
    setErr("");
    try {
      const { accessToken, refreshToken } = await api.teacherLogin(
        Number(classId),
        pwd
      );
      setTeacherAuth(String(classId), accessToken, refreshToken);
      setPwd("");
      onSuccess?.();
    } catch (e) {
      setErr(e.message || t("wrongPassword"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <motion.div
        className="rounded-2xl bg-indigo-50 p-4 dark:bg-indigo-500/10"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          {classLabel(Number(classId), lang)}
        </p>
        <div className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
          <Icon name="user" className="h-4 w-4 text-indigo-500" />
          {teacherName}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
          {t("password")}
        </label>
        <input
          type="password"
          autoFocus
          value={pwd}
          onChange={(e) => {
            setPwd(e.target.value);
            setErr("");
          }}
          placeholder={t("enterPassword")}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-950"
        />
        {err && (
          <motion.p
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            <Icon name="alert" className="h-3.5 w-3.5" />
            {err}
          </motion.p>
        )}
      </motion.div>

      <motion.button
        type="submit"
        disabled={busy || !pwd}
        whileTap={{ scale: 0.97 }}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-700 disabled:opacity-60"
      >
        <Icon name="unlock" className="h-4 w-4" />
        {busy ? "…" : t("unlock")}
      </motion.button>
    </form>
  );
}