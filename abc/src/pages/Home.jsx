import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import Reveal from "../components/Reveal.jsx";
import Portrait from "../components/Portrait.jsx";
import Gallery from "../components/Gallery.jsx";
import CountUp from "../components/CountUp.jsx";
import { FACILITIES, SCHOOL, FACTS, STORY } from "../data/school.js";
import { useClock } from "../hooks/useClock.js";
import { useMedia } from "../hooks/useMedia.js";
import { classLabel } from "../utils/format.js";

export default function Home() {
  const { t, lang, classes, classesLoading, hmAuth } = useApp();
  const { gallery, hm, error } = useMedia();

  const totalStudents = classes.reduce((s, c) => s + (c.studentCount || 0), 0);
  const todayFact = FACTS[new Date().getDate() % FACTS.length];
  const hmName = hm?.caption?.[lang] || hm?.caption?.en || "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Hero photos={gallery.slice(0, 6)} />

      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[
          { key: "statClasses", value: classes.length || 8, icon: "graduation" },
          { key: "statStudents", value: totalStudents, icon: "users" },
          { key: "statTeachers", value: classes.length, icon: "user" },
          { key: "statYears", value: 25, suffix: "+", icon: "sparkles" },
        ].map((s, i) => (
          <Reveal key={s.key} delay={i * 0.08}>
            <div className="card p-4">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <Icon name={s.icon} className="h-4 w-4 text-indigo-500" />
                {t(s.key)}
              </p>
              <p className="mt-1.5 text-3xl font-extrabold tabular-nums">
                <CountUp value={s.value} suffix={s.suffix || ""} duration={1.4} />
              </p>
            </div>
          </Reveal>
        ))}
      </section>

      {/* Headmaster */}
      <Section title={t("hmTitle")}>
        <Reveal>
          <div className="card grid items-center gap-6 p-5 sm:grid-cols-[220px_1fr] sm:p-7">
            <div className="glow-border mx-auto aspect-square w-52 rounded-full">
              <div className="h-full w-full overflow-hidden rounded-full">
                <Portrait src={hm?.url} alt={hmName || t("hmTitle")} />
              </div>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-2xl font-extrabold">{hmName || t("hmTitle")}</p>
              <p className="mt-1 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {t("hmTitle")} · {SCHOOL.name[lang]}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t("hmMessage")}
              </p>
              {hmAuth && <ManageLink />}
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Teachers: each card opens that class's own page */}
      <Section title={t("teachersTitle")} sub={t("teachersSub")}>
        {classesLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="h-64 animate-shimmer rounded-3xl bg-slate-200 dark:bg-slate-900" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {classes.map((c, i) => {
              const name = c.teacherName?.[lang] || c.teacherName?.en || "—";
              return (
                <Reveal key={c.classId} delay={(i % 4) * 0.08}>
                  <Link to={`/class/${c.classId}`} className="glow-border group block rounded-3xl">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
                      <Portrait src={c.teacherPhoto} alt={name} className="transition duration-700 group-hover:scale-110" />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-10 text-white">
                        <p className="text-base font-extrabold">{classLabel(c.classId, lang)}</p>
                        <p className="truncate text-xs font-semibold text-white/80">{name}</p>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </Section>

      {/* School photos */}
      <Section title={t("galleryTitle")} sub={t("gallerySub")}>
        {gallery.length ? (
          <Gallery photos={gallery} />
        ) : (
          <div className="card border-dashed p-10 text-center text-sm text-slate-500">
            <Icon name="image" className="mx-auto mb-2 h-8 w-8 text-indigo-500" />
            {error || t("galleryEmpty")}
            {hmAuth && <ManageLink />}
          </div>
        )}
      </Section>

      <Reveal className="mt-12">
        <div className="relative overflow-hidden rounded-3xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
          <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            {t("factOfDay")}
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-amber-900 dark:text-amber-100">
            {todayFact[lang] || todayFact.en}
          </p>
        </div>
      </Reveal>

      <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: "pin", label: t("infoAddress"), value: t("addressValue") },
          { icon: "clock", label: t("infoTiming"), value: t("timingValue") },
          { icon: "book", label: t("infoMedium"), value: t("mediumValue") },
          { icon: "shield", label: t("infoBoard"), value: t("boardValue") },
        ].map((item, i) => (
          <Reveal key={item.label} delay={i * 0.06}>
            <div className="card h-full p-4">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <Icon name={item.icon} className="h-4 w-4" />
                {item.label}
              </p>
              <p className="mt-1.5 text-sm font-semibold">{item.value}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <Section title={t("facilitiesTitle")} sub={t("facilitiesSub")}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FACILITIES.map((f, i) => (
            <Reveal key={f.key} from={i % 2 ? "right" : "left"}>
              <div className="card h-full p-4 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    <Icon name={f.icon} className="h-4 w-4" />
                  </span>
                  <p className="text-sm font-bold">{f.title[lang] || f.title.en}</p>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.desc[lang] || f.desc.en}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, sub, children }) {
  return (
    <section className="mt-12">
      <Reveal>
        <h2 className="text-xl font-extrabold sm:text-2xl">{title}</h2>
        <span className="mt-2 block h-1 w-16 rounded-full bg-gradient-to-r from-indigo-500 to-amber-400" />
        {sub && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{sub}</p>}
      </Reveal>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ManageLink() {
  const { t } = useApp();
  return (
    <Link to="/admin/photos" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
      <Icon name="camera" className="h-3.5 w-3.5" />
      {t("managePhotos")}
    </Link>
  );
}

/** Banner that cross-fades through the newest school photos. */
function Hero({ photos }) {
  const { t, lang } = useApp();
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduced || photos.length < 2) return;
    const id = setInterval(() => setI((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, [reduced, photos.length]);

  const photo = photos.length ? photos[i % photos.length] : null;

  return (
    <section className="relative isolate flex min-h-[460px] items-end overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-800 via-indigo-600 to-violet-500 p-6 text-white shadow-2xl sm:p-10">
      <AnimatePresence>
        {photo && (
          <motion.img
            key={photo.id}
            src={photo.url}
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4 }}
          />
        )}
      </AnimatePresence>
      {photo && <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />}

      <motion.div className="max-w-3xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide backdrop-blur">
          <Icon name="sparkles" className="h-3.5 w-3.5" />
          {t("storyBadge")}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">{SCHOOL.name[lang]}</h1>
        <p className="mt-2 text-sm font-bold text-amber-300">{SCHOOL.place[lang]}</p>
        <p className="mt-3 text-sm leading-relaxed text-white/90">{STORY[lang] || STORY.en}</p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link to="/attendance" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5">
            <Icon name="check" className="h-4 w-4" />
            {t("ctaAttendance")}
          </Link>
          <Link to="/heart" className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-4 py-2.5 text-sm font-bold backdrop-blur transition hover:bg-white/20">
            <Icon name="heart" className="h-4 w-4" />
            {t("ctaHeart")}
          </Link>
          <Clock />
        </div>
      </motion.div>
    </section>
  );
}

// Separate component so the ticking clock doesn't re-render the whole page.
function Clock() {
  const { lang } = useApp();
  const now = useClock(1000);
  return (
    <span className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold tabular-nums backdrop-blur">
      {now.toLocaleTimeString(lang === "ta" ? "ta-IN" : "en-IN")}
    </span>
  );
}
