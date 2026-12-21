import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { Icon } from "../components/Icons.jsx";
import CountUp from "../components/CountUp.jsx";
import Avatar from "../components/Avatar.jsx";
import { classLabel, prettyDate, todayISO } from "../utils/format.js";
import { exportSheets } from "../utils/excel.js";

export default function HeartOfSchool() {
  const {
    t,
    lang,
    hmToken,
    setHmAuth,
    hmAuth,
    handleAuthError,
    clearHm,
    tryRefresh,
  } = useApp();

  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState(todayISO());
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);

  const showToast = (m) => {
    setToast(m);
    window.setTimeout(() => setToast(""), 2000);
  };

  const loadData = useCallback(async () => {
    if (!hmAuth) return;
    setLoading(true);
    try {
      const res = await api.getAttendanceSummary(date, hmToken);
      setData(res.data || []);
    } catch (e) {
      if (e.status === 401) {
        const fresh = await tryRefresh();
        if (!fresh) handleAuthError();
      } else {
        console.error(e);
      }
    } finally {
      setLoading(false);
    }
  }, [date, hmAuth, hmToken, handleAuthError, tryRefresh]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totals = useMemo(
    () =>
      data.reduce(
        (a, c) => ({
          present: a.present + c.present,
          absent: a.absent + c.absent,
          notMarked: a.notMarked + c.notMarked,
          total: a.total + c.total,
        }),
        { present: 0, absent: 0, notMarked: 0, total: 0 }
      ),
    [data]
  );

  const handleLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const { accessToken, refreshToken } = await api.hmLogin(pwd);
      setHmAuth(accessToken, refreshToken);
      setPwd("");
    } catch (e) {
      setErr(e.message || t("wrongPassword"));
    } finally {
      setBusy(false);
    }
  };

  const handleExportAll = () => {
    const sheets = data.map((c) => ({
      name: classLabel(c.classId, lang),
      rows: [
        [`${classLabel(c.classId, lang)} — ${prettyDate(date, lang)}`],
        [`${t("classTeacher")}: ${c.teacher?.name?.[lang] || "—"}`],
        [],
        [t("rollNo"), t("student"), t("status"), t("remarks")],
        ...c.students.map((s) => [
          s.roll,
          s.name[lang],
          c.records[s._id]?.status ? t(c.records[s._id].status) : t("notMarked"),
          c.records[s._id]?.remarks || "",
        ]),
      ],
    }));
    exportSheets(`school-attendance-${date}.xlsx`, sheets);
    showToast(t("exportAll") + " ✓");
  };

  if (!hmAuth) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", damping: 22 }}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900"
        >
          <motion.span
            className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/30"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Icon name="heart" className="h-7 w-7" />
          </motion.span>
          <h1 className="mt-4 text-xl font-extrabold">{t("hmLogin")}</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t("hmLoginSub")}
          </p>
          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <input
              type="password"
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
                className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <Icon name="alert" className="h-3.5 w-3.5" />
                {err}
              </motion.p>
            )}
            <motion.button
              type="submit"
              disabled={busy}
              whileTap={{ scale: 0.97 }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              <Icon name="shield" className="h-4 w-4" />
              {busy ? "…" : t("signIn")}
            </motion.button>
            <p className="pt-1 text-center text-[11px] text-slate-400">
              {t("defaultNote")}
            </p>
          </form>
        </motion.div>
      </div>
    );
  }

  const overallPct = totals.total
    ? Math.round((totals.present / totals.total) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold sm:text-3xl">
            <Icon name="heart" className="h-6 w-6 text-rose-500" />
            {t("hmDashboard")}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t("hmSubtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-900"
          />
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => clearHm()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Icon name="logout" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("logout")}</span>
          </motion.button>
        </div>
      </div>

      {/* Narrative + progress ring */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-5 flex items-center gap-5 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 to-pink-50 p-5 dark:border-rose-500/30 dark:from-rose-500/10 dark:to-pink-500/10"
      >
        <ProgressRing percent={overallPct} />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-rose-700 dark:text-rose-400">
            {t("heartNote")}
          </p>
          <p className="mt-1 text-sm text-rose-900 dark:text-rose-200">
            {t("heartNoteBody", {
              present: totals.present,
              total: totals.total,
            })}
          </p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        <MiniStat
          label={t("totalStudents")}
          value={totals.total}
          icon="users"
          tone="slate"
        />
        <MiniStat
          label={t("present")}
          value={totals.present}
          icon="check"
          tone="emerald"
        />
        <MiniStat
          label={t("absent")}
          value={totals.absent}
          icon="close"
          tone="rose"
        />
        <MiniStat
          label={t("notMarked")}
          value={totals.notMarked}
          icon="info"
          tone="amber"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleExportAll}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-700"
        >
          <Icon name="download" className="h-3.5 w-3.5" />
          {t("exportAll")}
        </motion.button>
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <Icon name="calendar" className="h-3.5 w-3.5" />
          {prettyDate(date, lang)}
        </span>
      </div>

      <h2 className="mt-7 text-sm font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {t("classWise")}
      </h2>

      {loading ? (
        <div className="mt-3 space-y-2.5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-20 animate-shimmer rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : (
        <motion.div
          className="mt-3 space-y-2.5"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.06 } },
          }}
        >
          {data.map((c) => {
            const isOpen = open === c.classId;
            const pct = c.total ? Math.round((c.present / c.total) * 100) : 0;
            const teacherName = c.teacher?.name?.[lang] || "—";
            const teacherPhoto = c.teacher?.photo?.url || "";
            return (
              <motion.div
                key={c.classId}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: { opacity: 1, y: 0 },
                }}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  onClick={() => setOpen(isOpen ? null : c.classId)}
                  className="flex w-full items-center gap-3 p-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 sm:p-4"
                >
                  {/* Class badge + teacher avatar */}
                  <div className="relative shrink-0">
                    <Avatar
                      name={teacherName}
                      photo={teacherPhoto}
                      size="lg"
                    />
                    <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-[10px] font-extrabold text-white shadow-md">
                      {c.classId}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold">
                      {classLabel(c.classId, lang)}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {teacherName}
                    </p>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{
                          duration: 0.6,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold">
                    <span className="rounded-lg bg-emerald-50 px-2 py-1 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                      {c.present} P
                    </span>
                    <span className="rounded-lg bg-rose-50 px-2 py-1 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
                      {c.absent} A
                    </span>
                    <span className="hidden rounded-lg bg-slate-100 px-2 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300 sm:inline">
                      {c.notMarked} —
                    </span>
                  </div>

                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="grid shrink-0 place-items-center text-slate-400"
                  >
                    <Icon name="chevron-down" className="h-4 w-4" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        duration: 0.25,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="overflow-hidden border-t border-slate-200 dark:border-slate-800"
                    >
                      <div className="px-3.5 pb-3.5 pt-2 sm:px-4">
                        {c.present + c.absent === 0 ? (
                          <p className="py-4 text-center text-xs text-slate-400">
                            {t("noData")}
                          </p>
                        ) : (
                          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                            {c.students.map((s) => {
                              const st = c.records[s._id]?.status;
                              return (
                                <li
                                  key={s._id}
                                  className="flex items-start gap-2.5 py-2"
                                >
                                  {/* Student avatar with roll badge */}
                                  <div className="relative shrink-0">
                                    <Avatar
                                      name={s.name[lang]}
                                      photo={s.photo?.url || ""}
                                      size="sm"
                                    />
                                    <span className="absolute -bottom-1 -right-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-white px-0.5 text-[8px] font-extrabold text-slate-600 shadow dark:bg-slate-800 dark:text-slate-300">
                                      {s.roll}
                                    </span>
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold">
                                      {s.name[lang]}
                                    </p>
                                    {c.records[s._id]?.remarks && (
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        {c.records[s._id].remarks}
                                      </p>
                                    )}
                                  </div>

                                  <span
                                    className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                      st === "present"
                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                                        : st === "absent"
                                        ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
                                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                    }`}
                                  >
                                    {st ? t(st) : t("notMarked")}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────

function MiniStat({ label, value, icon, tone }) {
  const tones = {
    slate:
      "border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white",
    emerald:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
    rose: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400",
    amber:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
  };
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`rounded-2xl border p-3.5 ${tones[tone]}`}
    >
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide opacity-80">
        <Icon name={icon} className="h-3.5 w-3.5" />
        {label}
      </p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums">
        <CountUp value={value} />
      </p>
    </motion.div>
  );
}

function ProgressRing({ percent = 0, size = 72, stroke = 6 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-rose-200 dark:text-rose-500/20"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="text-rose-500 dark:text-rose-400"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (c * percent) / 100 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="text-sm font-extrabold tabular-nums text-rose-700 dark:text-rose-300">
          <CountUp value={percent} suffix="%" />
        </span>
      </div>
    </div>
  );
}