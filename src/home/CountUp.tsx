"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { EASE_OUT } from "~/components/mdx/flow";

const format = new Intl.NumberFormat("en-US");

/** Renders `value` on the server and counts up to it from zero the first time it scrolls into view. */
export function CountUp({
  value,
  suffix,
  className,
}: {
  value: number;
  suffix: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || reduce) {
      return;
    }

    const controls = animate(0, value, {
      duration: 1.6,
      ease: EASE_OUT,
      onUpdate: (now) => {
        if (ref.current) {
          ref.current.textContent = `${format.format(Math.round(now))}${suffix}`;
        }
      },
    });

    return () => controls.stop();
  }, [inView, reduce, value, suffix]);

  return (
    <strong ref={ref} className={className}>
      {format.format(value)}
      {suffix}
    </strong>
  );
}
