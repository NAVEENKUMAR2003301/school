import { useEffect, useState } from "react";
import { animate, useMotionValue, useReducedMotion } from "framer-motion";

/**
 * useCountUp(target, duration)
 * Returns a number that animates from its previous value to `target`.
 * Re-animates when `target` changes. Respects prefers-reduced-motion.
 */
export function useCountUp(target = 0, duration = 1.2) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(reduced ? target : 0);
  const mv = useMotionValue(reduced ? target : 0);

  useEffect(() => {
    if (reduced) {
      setValue(target);
      mv.set(target);
      return;
    }
    const controls = animate(mv, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [target, duration, mv, reduced]);

  return value;
}