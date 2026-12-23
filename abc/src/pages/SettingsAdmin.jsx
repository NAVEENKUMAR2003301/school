import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { Icon } from "../components/Icons.jsx";

export default function SettingsAdmin() {
  const { t, hmToken, hmAuth } = useApp();
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const loadLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await api.getAuditLogs(hmToken);
      setLogs(res.logs || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (hmAuth) loadLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hmAuth]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (next.length < 6) return setMsg({ type: "error", text: t("passwordTooShort") });
    if (next !== confirm) return setMsg({ type: "error", text: t("passwordMismatch") });
    setBusy(true);
    try {
      await api.changeHmPassword(cur, next, hmToken);
      setCur("");
      setNext("");
      setConfirm("");
      sessionStorage.removeItem("hmDefaultPwd");
      setMsg({ type: "success", text: t("passwordSaved") });
      loadLogs();
    } catch (e) {
      setMsg({
        type: "error",
        text: e.status === 401 ? t("currentPasswordWrong") : e.message,
      });
    } finally {
      setBusy(false);
    }
  };

  if (!hmAuth) return <p className="p-8 text-center text-sm">{t("hmLogin")}</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t("settingsAdminTitle")}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {t("settingsAdminSub")}
      </p>

      {/* HM password change */}
      <form
        onSubmit={submit}
        className="mt-6 space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("changeHmPassword")}
        </h2>
        <input
          type="password"
          value={cur}
          onChange={(e) => setCur(e.target.value)}
          placeholder={t("currentPassword")}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-950"
        />
        <input
          type="password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          placeholder={t("newPassword")}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-950"
        />
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder={t("confirmPassword")}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-950"
        />
        {msg.text && (
          <p
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
              msg.type === "success"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
            }`}
          >
            <Icon name={msg.type === "success" ? "check" : "alert"} className="h-3.5 w-3.5" />
            {msg.text}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60"
        >
          <Icon name="save" className="h-4 w-4" />
          {busy ? "…" : t("savePassword")}
        </button>
      </form>

      {/* Audit log */}
      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("activityLog")}
        </h2>
        {loadingLogs ? (
          <p className="mt-4 text-center text-xs text-slate-400">Loading…</p>
        ) : logs.length === 0 ? (
          <p className="mt-4 text-center text-xs text-slate-400">{t("noActivity")}</p>
        ) : (
          <ul className="mt-3 max-h-96 space-y-1 overflow-y-auto">
            {logs.map((l, i) => (
              <li
                key={i}
                className="flex items-start gap-2 border-b border-slate-100 py-2 text-xs last:border-0 dark:border-slate-800"
              >
                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {l.actor}
                </span>
                <span className="flex-1 font-semibold text-slate-700 dark:text-slate-300">
                  {l.action}
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">
                  {new Date(l.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}