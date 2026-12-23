"use client";

import Image from "next/image";
import { LazyMotion, MotionConfig, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

export function HeroArt() {
  const reduceMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <m.div
          className="hero-art"
          initial={false}
          whileInView={reduceMotion ? undefined : { scale: [0.985, 1] }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          viewport={{ once: true, amount: 0.35 }}
        >
          <Image
            src="/marketplace-hero.webp"
            alt="A dashboard UI kit on a tablet beside a green brand booklet and an orange art print"
            fill
            preload
            unoptimized
          />
        </m.div>
      </LazyMotion>
    </MotionConfig>
  );
}
