import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import { FACILITIES, SCHOOL, FACTS, STORY } from "../data/school.js";
import { useClock } from "../hooks/useClock.js";
import CountUp from "../components/CountUp.jsx";

export default function Home() {
  const { t, lang, classes } = useApp();
  const reduced = useReducedMotion();

  const totalStudents = classes.reduce((s, c) => s + (c.studentCount || 0), 0);
  const totalTeachers = classes.length;
  const totalClasses = classes.length || 8;

  const now = useClock(1000);
  const todayFact = FACTS[new Date().getDate() % FACTS.length];
  const story = STORY[lang] || STORY.en;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* ── HERO ──────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-2xl sm:p-10 dark:border-slate-800">
        {/* Animated orbs */}
        {!reduced && (
          <>
            <motion.div
              className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.75, 0.5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
              animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
            />
          </>
        )}

        <div className="relative max-w-3xl">
          <motion.span
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide backdrop-blur-sm"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 }}
          >
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            {t("storyBadge")}
          </motion.span>

          <motion.h1
            className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            {SCHOOL.name[lang] || SCHOOL.name.en}
          </motion.h1>

          <motion.p
            className="mt-2 text-sm font-semibold text-white/80"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
          >
            {SCHOOL.place[lang] || SCHOOL.place.en}
          </motion.p>

          <motion.p
            className="mt-4 text-sm leading-relaxed text-white/90 sm:text-base"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {story}
          </motion.p>

          <motion.div
            className="mt-6 flex flex-wrap gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38 }}
          >
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/attendance"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-lg transition-colors hover:bg-indigo-50"
              >
                <Icon name="check" className="h-4 w-4" />
                {t("ctaAttendance")}
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/heart"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-4 py-2.5 text-sm font-bold backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Icon name="heart" className="h-4 w-4" />
                {t("ctaHeart")}
              </Link>
            </motion.div>
          </motion.div>

          {/* Live clock */}
          <motion.div
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold backdrop-blur-sm tabular-nums"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {now.toLocaleTimeString(lang === "ta" ? "ta-IN" : "en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </motion.div>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────── */}
      <motion.section
        className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.08, delayChildren: 0.4 } },
        }}
      >
        {[
          { key: "statClasses", value: totalClasses, icon: "graduation" },
          { key: "statStudents", value: totalStudents, icon: "users" },
          { key: "statTeachers", value: totalTeachers, icon: "user" },
          { key: "statYears", value: 25, suffix: "+", icon: "sparkles" },
        ].map((s) => (
          <motion.div
            key={s.key}
            variants={{
              hidden: { opacity: 0, y: 20, scale: 0.95 },
              show: { opacity: 1, y: 0, scale: 1 },
            }}
            whileHover={{ y: -3 }}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Icon name={s.icon} className="h-4 w-4" />
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t(s.key)}
              </span>
            </div>
            <p className="mt-1.5 text-3xl font-extrabold tabular-nums">
              <CountUp value={s.value} suffix={s.suffix || ""} duration={1.4} />
            </p>
          </motion.div>
        ))}
      </motion.section>

      {/* ── FACT OF DAY ───────────────────────────────── */}
      <motion.section
        className="mt-8"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65 }}
      >
        <div className="relative overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 p-5 dark:border-amber-500/30 dark:from-amber-500/10 dark:to-yellow-500/10">
          <motion.div
            className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-300/30 blur-2xl dark:bg-amber-500/20"
            animate={reduced ? undefined : { scale: [1, 1.25, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative flex items-start gap-3">
            <motion.span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-500 text-white shadow-lg shadow-amber-500/30"
              animate={reduced ? undefined : { rotate: [0, 8, -8, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 5 }}
            >
              <Icon name="sparkles" className="h-5 w-5" />
            </motion.span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                {t("factOfDay")}
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed text-amber-900 dark:text-amber-100">
                {todayFact[lang] || todayFact.en}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ── INFO GRID ─────────────────────────────────── */}
      <motion.section
        className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.06 } },
        }}
      >
        {[
          { icon: "pin", label: t("infoAddress"), value: t("addressValue") },
          { icon: "clock", label: t("infoTiming"), value: t("timingValue") },
          { icon: "book", label: t("infoMedium"), value: t("mediumValue") },
          { icon: "shield", label: t("infoBoard"), value: t("boardValue") },
        ].map((i) => (
          <motion.div
            key={i.label}
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <Icon name={i.icon} className="h-4 w-4" />
              <span className="text-[11px] font-bold uppercase tracking-wide">
                {i.label}
              </span>
            </div>
            <p className="mt-1.5 text-sm font-semibold">{i.value}</p>
          </motion.div>
        ))}
      </motion.section>

      {/* ── FACILITIES ────────────────────────────────── */}
      <motion.section
        className="mt-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.06 } },
        }}
      >
        <h2 className="text-lg font-extrabold sm:text-xl">{t("facilitiesTitle")}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t("facilitiesSub")}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FACILITIES.map((f) => (
            <motion.div
              key={f.key}
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              whileHover={{ y: -4, transition: { duration: 0.15 } }}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                  <Icon name={f.icon} className="h-4 w-4" />
                </span>
                <p className="text-sm font-bold">{f.title[lang] || f.title.en}</p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {f.desc[lang] || f.desc.en}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}