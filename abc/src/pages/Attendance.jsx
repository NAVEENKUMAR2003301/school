import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import Modal from "../components/Modal.jsx";
import ClassLogin from "../components/ClassLogin.jsx";
import Avatar from "../components/Avatar.jsx";
import { classLabel } from "../utils/format.js";

export default function Attendance() {
  const { t, lang, classes, classesLoading, isUnlocked } = useApp();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);

  const handleClick = (id) => {
    if (isUnlocked(id)) navigate(`/attendance/${id}`);
    else setSelected(id);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {t("attendanceTitle")}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t("attendanceSubtitle")}
          </p>
        </div>
        <Link
          to="/setup"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Icon name="shield" className="h-4 w-4" />
          {t("setupLink")}
        </Link>
      </div>

      {classesLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="h-44 animate-shimmer rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : (
        <motion.div
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.05 } },
          }}
        >
          {classes.map((c) => {
            const id = String(c.classId);
            const unlocked = isUnlocked(id);
            const teacherDisplay =
              c.teacherName?.[lang] || c.teacherName?.en || `Class ${c.classId}`;
            return (
              <motion.button
                key={id}
                variants={{
                  hidden: { opacity: 0, y: 20, scale: 0.96 },
                  show: { opacity: 1, y: 0, scale: 1 },
                }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleClick(id)}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
              >
                <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/10 transition-transform group-hover:scale-125" />

                <div className="relative flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-base font-extrabold text-white shadow-lg shadow-indigo-500/25">
                    {c.classId}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
                      unlocked
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    <Icon
                      name={unlocked ? "unlock" : "lock"}
                      className="h-3 w-3"
                    />
                    {unlocked ? t("open") : t("locked")}
                  </span>
                </div>

                <h3 className="relative mt-3 text-sm font-extrabold">
                  {classLabel(c.classId, lang)}
                </h3>

                {/* Teacher with avatar */}
                <div className="relative mt-2 flex items-center gap-2">
                  <Avatar
                    name={teacherDisplay}
                    photo={c.teacherPhoto || ""}
                    size="sm"
                  />
                  <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {c.teacherName?.[lang] || "—"}
                  </span>
                </div>

                <div className="relative mt-3 flex items-center gap-1.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                  <Icon name="users" className="h-3.5 w-3.5" />
                  {c.studentCount} {t("studentsCount")}
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      )}

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={t("classLogin")}
        subtitle={t("classLoginSub")}
        size="sm"
      >
        {selected && (
          <ClassLogin
            classId={selected}
            onSuccess={() => {
              const id = selected;
              setSelected(null);
              navigate(`/attendance/${id}`);
            }}
          />
        )}
      </Modal>
    </div>
  );
}