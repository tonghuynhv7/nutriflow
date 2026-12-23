"use client";

import { motion } from "framer-motion";

interface Props {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  label: string;
  children?: React.ReactNode;
}

export function ProgressRing({ value, max, size = 208, stroke = 18, label, children }: Props) {
  const r = (size - stroke) / 2;
  const ratio = max > 0 ? Math.min(value / max, 1) : 0;
  return (
    <div
      role="img"
      aria-label={label}
      className="relative aspect-square w-full"
      style={{ maxWidth: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-brand-soft" />
        {ratio > 0 && (
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            className="stroke-brand"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: ratio }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">{children}</div>
    </div>
  );
}
