import { motion, useScroll } from "framer-motion";
import Navbar from "./Navbar.jsx";
import { useApp } from "../context/AppContext.jsx";
import { SCHOOL } from "../data/school.js";

export default function Layout({ children }) {
  const { lang } = useApp();
  const { scrollYProgress } = useScroll();
  const schoolName = SCHOOL.name[lang] || SCHOOL.name.en;
  const placeName = SCHOOL.place[lang] || SCHOOL.place.en;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Ambient background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-pulse-slow absolute -top-40 -right-40 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/10" />
        <div
          className="animate-pulse-slow absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-500/10"
          style={{ animationDelay: "3s" }}
        />
      </div>

      <div className="relative">
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollYProgress }}
          className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400"
        />
        <Navbar />
        <main className="pb-16">{children}</main>
        <footer className="border-t border-slate-200 bg-white/60 py-5 text-center text-[11px] font-medium text-slate-500 transition-colors dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
          © {new Date().getFullYear()} — {schoolName}, {placeName}
        </footer>
      </div>
    </div>
  );
}