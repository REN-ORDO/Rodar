"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * Entrada de sección: sube 24 px y aparece, una sola vez.
 * Con reduced motion solo hace el fundido (sin desplazamiento).
 */
export function Reveal({
  children,
  delay = 0,
  className,
  onLoad = false,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** true = anima al cargar (hero); false = al entrar en pantalla */
  onLoad?: boolean;
  as?: "div" | "li" | "p";
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const hidden = reduce
    ? { opacity: 0 }
    : { opacity: 0, transform: "translateY(24px)" };
  const shown = reduce
    ? { opacity: 1 }
    : { opacity: 1, transform: "translateY(0px)" };
  const transition = {
    duration: reduce ? 0.2 : 0.6,
    ease: EASE_OUT,
    delay,
  };

  return onLoad ? (
    <Comp
      className={className}
      initial={hidden}
      animate={shown}
      transition={transition}
    >
      {children}
    </Comp>
  ) : (
    <Comp
      className={className}
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, amount: 0.25 }}
      transition={transition}
    >
      {children}
    </Comp>
  );
}
