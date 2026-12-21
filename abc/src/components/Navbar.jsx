import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "./Icons.jsx";
import { SCHOOL } from "../data/school.js";

export default function Navbar() {
  const { t, lang, theme, toggleTheme, toggleLang, hmAuth, clearHm } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const schoolName = SCHOOL.name[lang] || SCHOOL.name.en;

  // Public links
  const links = [
    { to: "/", label: t("home"), icon: "sparkles" },
    { to: "/attendance", label: t("attendance"), icon: "check" },
    { to: "/setup", label: t("setup"), icon: "shield" },
    { to: "/heart", label: t("heart"), icon: "heart" },
  ];

  // HM-only link
  const adminLink = hmAuth
    ? { to: "/admin", label: t("adminTitle"), icon: "shield" }
    : null;

  const handleLogout = () => {
    clearHm();
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-xl transition-colors dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5"
          onClick={() => setMenuOpen(false)}
        >
          <motion.span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30"
            whileHover={{ rotate: -8, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <Icon name="graduation" className="h-5 w-5" />
          </motion.span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold leading-tight">
              {schoolName}
            </p>
            <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {SCHOOL.place[lang] || SCHOOL.place.en}
            </p>
          </div>
        </Link>

        {/* Desktop links */}
        <nav className="ml-auto hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon name={l.icon} className="h-3.5 w-3.5" />
                  {l.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}

          {/* HM Admin link — distinct rose/amber style */}
          {adminLink && (
            <NavLink
              to={adminLink.to}
              className={({ isActive }) =>
                `relative ml-1 inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  isActive
                    ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                    : "border-rose-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon name={adminLink.icon} className="h-3.5 w-3.5" />
                  {adminLink.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-rose-500"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          )}
        </nav>

        {/* Right controls */}
        <div className="ml-auto flex items-center gap-1.5 md:ml-2">
          {/* Language toggle */}
          <motion.button
            onClick={toggleLang}
            whileTap={{ scale: 0.93 }}
            className="grid h-9 min-w-[42px] place-items-center rounded-xl border border-slate-200 bg-white px-2 text-[11px] font-extrabold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            title={lang === "ta" ? "Switch to English" : "தமிழுக்கு மாற்று"}
          >
            {lang === "ta" ? "தமிழ்" : "EN"}
          </motion.button>

          {/* Theme toggle */}
          <motion.button
            onClick={toggleTheme}
            whileTap={{ scale: 0.93, rotate: 15 }}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.2 }}
                className="grid place-items-center"
              >
                <Icon name={theme === "dark" ? "sun" : "moon"} className="h-4 w-4" />
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {/* HM logout (desktop) */}
          {hmAuth && (
            <motion.button
              onClick={handleLogout}
              whileTap={{ scale: 0.93 }}
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20 md:inline-flex"
              title={t("logout")}
              aria-label={t("logout")}
            >
              <Icon name="logout" className="h-3.5 w-3.5" />
            </motion.button>
          )}

          {/* Mobile menu button */}
          <motion.button
            onClick={() => setMenuOpen((p) => !p)}
            whileTap={{ scale: 0.93 }}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <Icon name={menuOpen ? "close" : "menu"} className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 md:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-3">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`
                  }
                >
                  <Icon name={l.icon} className="h-4 w-4" />
                  {l.label}
                </NavLink>
              ))}

              {/* HM Admin link (mobile) */}
              {adminLink && (
                <NavLink
                  to={adminLink.to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `mt-1 inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
                      isActive
                        ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                        : "border-rose-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
                    }`
                  }
                >
                  <Icon name={adminLink.icon} className="h-4 w-4" />
                  {adminLink.label}
                </NavLink>
              )}

              {/* HM logout (mobile) */}
              {hmAuth && (
                <button
                  onClick={handleLogout}
                  className="mt-2 inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-bold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-400"
                >
                  <Icon name="logout" className="h-4 w-4" />
                  {t("logout")}
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}