"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Aparece al ritmo del scroll: se arma mientras el bloque entra en
 * pantalla y se deshace si vuelves a subir (no es de una sola vez).
 * `lag` (0–0.6) retrasa el inicio para escalonar varios bloques.
 */
export function ScrollReveal({
  children,
  className,
  lag = 0,
  distance = 48,
}: {
  children: ReactNode;
  className?: string;
  lag?: number;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 50%"] });
  const opacity = useTransform(scrollYProgress, [lag, Math.min(1, lag + 0.7)], [0, 1]);
  const transform = useTransform(
    scrollYProgress,
    [lag, Math.min(1, lag + 0.7)],
    [`translateY(${distance}px)`, "translateY(0px)"],
  );

  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { opacity, transform }}>
      {children}
    </motion.div>
  );
}
