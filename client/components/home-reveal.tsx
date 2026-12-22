"use client";

import { LazyMotion, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

export function HomeReveal({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={false}
        whileInView={reduceMotion ? undefined : { opacity: [0.7, 1], y: [8, 0] }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        viewport={{ once: true, amount: 0.2 }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
