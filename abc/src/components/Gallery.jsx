import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "./Icons.jsx";
import Reveal from "./Reveal.jsx";

/** Photo grid with a full-screen viewer (arrow keys, Esc). */
export default function Gallery({ photos }) {
  const { lang } = useApp();
  const [index, setIndex] = useState(null);
  const open = index !== null && photos[index];
  const step = (d) => setIndex((i) => (i + d + photos.length) % photos.length);
  const caption = (p) => p.caption?.[lang] || p.caption?.en || "";

  useEffect(() => {
    if (index === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [index, photos.length]);

  return (
    <>
      <div className="columns-2 gap-3 md:columns-3">
        {photos.map((p, i) => (
          <Reveal key={p.id} from="zoom" delay={(i % 3) * 0.08} className="mb-3 break-inside-avoid">
            <button
              onClick={() => setIndex(i)}
              className="glow-border group block w-full rounded-2xl"
            >
              <span className="block overflow-hidden rounded-2xl">
                <img
                  src={p.url}
                  alt={caption(p)}
                  loading="lazy"
                  className="w-full transition duration-700 group-hover:scale-110"
                />
              </span>
              {caption(p) && (
                <span className="absolute inset-x-0 bottom-0 rounded-b-2xl bg-gradient-to-t from-black/75 to-transparent p-3 pt-8 text-left text-xs font-bold text-white">
                  {caption(p)}
                </span>
              )}
            </button>
          </Reveal>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIndex(null)}
          >
            <motion.img
              key={open.url}
              src={open.url}
              alt={caption(open)}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[75vh] max-w-full rounded-xl object-contain"
            />
            <p className="mt-3 text-sm font-semibold text-white">{caption(open)}</p>
            <div className="mt-3 flex gap-3" onClick={(e) => e.stopPropagation()}>
              {[
                ["arrow-left", () => step(-1), "Previous", ""],
                ["close", () => setIndex(null), "Close", ""],
                ["arrow-left", () => step(1), "Next", "rotate-180"],
              ].map(([icon, fn, label, cls]) => (
                <button
                  key={label}
                  aria-label={label}
                  onClick={fn}
                  className="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30"
                >
                  <Icon name={icon} className={`h-5 w-5 ${cls}`} />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
