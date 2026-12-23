import { motion, useReducedMotion } from "framer-motion";

/** Fades and lifts its content in as it scrolls into view. */
export default function Reveal({ children, delay = 0, from = "up", className = "" }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  const offset = { up: { y: 36 }, left: { x: -36 }, right: { x: 36 }, zoom: { scale: 0.9 } }[from];
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
