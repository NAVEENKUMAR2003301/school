import { motion, useMotionValue, useTransform, animate, useReducedMotion } from "framer-motion";
import { useEffect } from "react";

/**
 * <CountUp value={42} prefix="" suffix="" duration={1.2} className="" />
 * Renders an animated number as a <motion.span>.
 */
export default function CountUp({
  value = 0,
  prefix = "",
  suffix = "",
  duration = 1.2,
  className = "",
}) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(reduced ? value : 0);
  const text = useTransform(mv, (v) => `${prefix}${Math.round(v)}${suffix}`);

  useEffect(() => {
    if (reduced) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [value, duration, mv, reduced]);

  return <motion.span className={className}>{text}</motion.span>;
}