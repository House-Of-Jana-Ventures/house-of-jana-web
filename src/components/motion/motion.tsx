"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Small, quiet motion for the shop (owner, 2026-11-27), built with Motion
 * (Framer) in the manner of React Bits, Aceternity UI and Spectrum UI.
 * Everything stays still for visitors who prefer less motion, and shows at
 * once without JavaScript (the layout's <noscript> style for [data-reveal]).
 */

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades and rises into place the first time it scrolls into view (React Bits "Animated content"). */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "li" | "p" | "figure";
}) {
  const reduced = useReducedMotion();
  const Tag = motion[as];
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Tag
      data-reveal
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}

/** Words that come into focus one after another (React Bits "Blur text"). The text stays whole for screen readers. */
export function BlurWords({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  const lines = text.split("\n");
  if (reduced) {
    return (
      <span className={className}>
        {lines.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </span>
    );
  }
  let index = 0;
  return (
    <span className={cn("blur-text", className)}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.split(" ").map((word, wi, words) => {
            const i = index++;
            return (
              <span key={wi}>
                <motion.span
                  className="inline-block will-change-[filter,opacity,transform]"
                  initial={{ opacity: 0, filter: "blur(10px)", y: 8 }}
                  animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  transition={{ duration: 0.7, ease: EASE, delay: delay + i * 0.08 }}
                >
                  {word}
                </motion.span>
                {wi < words.length - 1 ? " " : null}
              </span>
            );
          })}
          {li < lines.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/** A number that counts up once it is seen, e.g. "50+" (React Bits "Count up"). */
export function CountUp({ value, className }: { value: string; className?: string }) {
  // Plain strings and a number, so the count isn't restarted on every update.
  const match = /^(\D*)(\d+)(.*)$/.exec(value);
  const prefix = match?.[1] ?? "";
  const target = match ? Number(match[2]) : 0;
  const suffix = match?.[3] ?? "";
  const counts = match !== null;
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!counts || reduced || !seen) return;
    const controls = animate(0, target, {
      duration: 1.4,
      ease: EASE,
      onUpdate: (v) => setShown(Math.round(v)),
      onComplete: () => setShown(target),
    });
    return () => controls.stop();
  }, [seen, reduced, counts, target]);

  if (!counts) return <span className={className}>{value}</span>;
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="tabular-nums">
        {prefix}
        {reduced ? target : shown}
        {suffix}
      </span>
    </span>
  );
}

/** A photo that settles in: a slow, slight zoom out as it fades in. */
export function SettleImage({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.6, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * A card with a soft light that follows the pointer (Aceternity UI's
 * spotlight cards), in Jana's light blue.
 */
export function SpotlightCard({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const sx = useSpring(x, { stiffness: 300, damping: 40 });
  const sy = useSpring(y, { stiffness: 300, damping: 40 });
  const background = useTransform(
    [sx, sy],
    ([px, py]) => `radial-gradient(380px circle at ${px}px ${py}px, rgba(0, 171, 228, 0.10), transparent 70%)`,
  );
  return (
    <div
      className={cn("group/spot relative overflow-hidden", className)}
      style={style}
      onPointerMove={(e) => {
        if (reduced) return;
        const box = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - box.left);
        y.set(e.clientY - box.top);
      }}
      onPointerLeave={() => {
        x.set(-400);
        y.set(-400);
      }}
    >
      {reduced ? null : <motion.span aria-hidden className="pointer-events-none absolute inset-0 z-0" style={{ background }} />}
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}

/** Children that appear one after another as the group scrolls into view. */
export function Stagger({ children, className, gap = 0.08 }: { children: ReactNode[]; className?: string; gap?: number }) {
  return (
    <>
      {children.map((child, i) => (
        <Reveal key={i} delay={i * gap} className={className}>
          {child}
        </Reveal>
      ))}
    </>
  );
}
