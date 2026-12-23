import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";

export default function AdminDashboard() {
  const { t, hmAuth } = useApp();

  if (!hmAuth) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Icon name="shield" className="mx-auto h-10 w-10 text-rose-500" />
        <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
          {t("hmLogin")}
        </p>
        <Link
          to="/heart"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white"
        >
          <Icon name="heart" className="h-4 w-4" />
          {t("heart")}
        </Link>
      </div>
    );
  }

  const cards = [
    {
      to: "/admin/photos",
      label: t("mediaAdminTitle"),
      desc: t("mediaAdminSub"),
      icon: "camera",
      tone: "indigo",
    },
    {
      to: "/admin/students",
      label: t("studentAdminTitle"),
      desc: t("studentAdminSub"),
      icon: "users",
      tone: "indigo",
    },
    {
      to: "/admin/attendance",
      label: t("attendanceAdminTitle"),
      desc: t("attendanceAdminSub"),
      icon: "check",
      tone: "emerald",
    },
    {
      to: "/admin/teachers",
      label: t("teacherAdminTitle"),
      desc: t("teacherAdminSub"),
      icon: "user",
      tone: "violet",
    },
    {
      to: "/admin/settings",
      label: t("settingsAdminTitle"),
      desc: t("settingsAdminSub"),
      icon: "shield",
      tone: "amber",
    },
  ];

  const tones = {
    indigo: "from-indigo-500 to-violet-600",
    emerald: "from-emerald-500 to-teal-600",
    violet: "from-violet-500 to-fuchsia-600",
    amber: "from-amber-500 to-orange-600",
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/30">
          <Icon name="shield" className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{t("adminTitle")}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t("adminSub")}</p>
        </div>
      </div>

      {sessionStorage.getItem("hmDefaultPwd") && (
        <Link to="/admin/settings" className="mt-4 block rounded-xl bg-amber-50 px-3 py-2.5 text-sm font-bold text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
          {t("changeDefaultPwd")}
        </Link>
      )}

      <motion.div
        className="mt-6 grid gap-3 sm:grid-cols-2"
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
      >
        {cards.map((c) => (
          <motion.div
            key={c.to}
            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
            whileHover={{ y: -3 }}
          >
            <Link
              to={c.to}
              className="group relative block overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40"
            >
              <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/10 transition-transform group-hover:scale-125" />
              <div className="relative flex items-start gap-3">
                <span
                  className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${tones[c.tone]} text-white shadow-lg`}
                >
                  <Icon name={c.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold">{c.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {c.desc}
                  </p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}