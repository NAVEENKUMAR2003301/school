import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import Portrait from "../components/Portrait.jsx";
import Reveal from "../components/Reveal.jsx";
import ClassLogin from "../components/ClassLogin.jsx";
import { classLabel } from "../utils/format.js";

/** One page per class; the class teacher's photo is the entrance. */
export default function ClassHome() {
  const { classId } = useParams();
  const { t, lang, classes, classesLoading, isUnlocked, clearTeacherToken } = useApp();
  const navigate = useNavigate();

  if (!/^[1-8]$/.test(classId)) return <Navigate to="/attendance" replace />;

  const n = Number(classId);
  const cls = classes.find((c) => c.classId === n);
  const name = cls?.teacherName?.[lang] || cls?.teacherName?.en || "—";
  const unlocked = isUnlocked(classId);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <Link to="/attendance" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-600">
        <Icon name="arrow-left" className="h-4 w-4" />
        {t("backToClasses")}
      </Link>

      <div className="mt-4 grid items-start gap-6 md:grid-cols-2">
        <motion.div
          className="glow-border rounded-3xl"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
            {classesLoading ? (
              <div className="h-full animate-shimmer bg-slate-200 dark:bg-slate-900" />
            ) : (
              <Portrait src={cls?.teacherPhoto} alt={name} />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5 pt-16 text-white">
              <p className="text-[11px] font-bold uppercase tracking-wide text-amber-300">{t("classTeacher")}</p>
              <p className="text-2xl font-extrabold">{name}</p>
            </div>
          </div>
        </motion.div>

        <Reveal from="right" className="space-y-4">
          <div>
            <h1 className="text-4xl font-extrabold">{classLabel(n, lang)}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              <Icon name="users" className="h-4 w-4" />
              {cls?.studentCount ?? "—"} {t("studentsCount")}
            </p>
          </div>

          <div className="card p-5">
            {unlocked ? (
              <div className="space-y-2">
                <Link
                  to={`/attendance/${classId}`}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  <Icon name="check" className="h-4 w-4" />
                  {t("ctaAttendance")}
                </Link>
                <button
                  onClick={() => clearTeacherToken(classId)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  <Icon name="lock" className="h-4 w-4" />
                  {t("lockExit")}
                </button>
              </div>
            ) : (
              <>
                <h2 className="mb-3 text-lg font-extrabold">{t("classLogin")}</h2>
                <ClassLogin key={classId} classId={classId} onSuccess={() => navigate(`/attendance/${classId}`)} />
              </>
            )}
          </div>

          <nav className="flex flex-wrap gap-2" aria-label={t("selectClass")}>
            {classes.map((c) => (
              <Link
                key={c.classId}
                to={`/class/${c.classId}`}
                aria-label={classLabel(c.classId, lang)}
                className={`grid h-10 w-10 place-items-center rounded-xl text-sm font-extrabold transition hover:-translate-y-0.5 ${
                  c.classId === n ? "bg-indigo-600 text-white" : "card"
                }`}
              >
                {c.classId}
              </Link>
            ))}
          </nav>
        </Reveal>
      </div>
    </div>
  );
}
