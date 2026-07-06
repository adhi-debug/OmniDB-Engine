"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useStore } from "./store";

const lines = [
  "[omnidb] kernel.boot v4.21.0  ok",
  "[omnidb] loading multi-engine support …  ok",
  "[omnidb] initializing connection pool …  ok",
  "[omnidb] mounting ER engine            …  ok",
  "[omnidb] ready.",
];

export function BootScreen() {
  const setBooted = useStore((s) => s.setBooted);
  const [visibleLines, setVisibleLines] = useState<string[]>([]);

  useEffect(() => {
    if (visibleLines.length >= lines.length) {
      const t = setTimeout(() => setBooted(true), 450);
      return () => clearTimeout(t);
    }

    const nextLine = lines[visibleLines.length];
    const t = setTimeout(() => setVisibleLines((prev) => [...prev, nextLine]), 180);
    return () => clearTimeout(t);
  }, [visibleLines.length, setBooted]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-background scanlines"
    >
      <div className="grid-bg absolute inset-0 opacity-40" />
      <div className="relative z-10 w-[640px] max-w-[92vw]">
        <div className="flex items-end gap-3 mb-8">
          <Logo />
          <div className="font-mono text-xs text-muted-foreground pb-1">v4.21.0 · engine</div>
        </div>
        <div className="border border-border bg-panel/70 backdrop-blur-sm">
          <div className="flex items-center gap-2 px-3 py-1.5 border-b border-border text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-amber pulse-dot text-amber" />
            boot sequence
            <span className="ml-auto">tty0</span>
          </div>
          <div className="p-4 font-mono text-[12px] leading-6 min-h-[260px]">
            {visibleLines.map((l, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-foreground/85"
              >
                <span className="text-cyan">›</span> {l}
              </motion.div>
            ))}
            {visibleLines.length < lines.length && (
              <div className="text-amber">
                <span className="text-cyan">›</span>{" "}
                {lines[visibleLines.length]}
                <span className="blink">▍</span>
              </div>
            )}
          </div>
          <div className="border-t border-border px-3 py-1.5 flex items-center gap-3 text-[10px] font-mono text-muted-foreground">
            <div className="flex-1 h-1 bg-secondary overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(visibleLines.length / lines.length) * 100}%` }}
                transition={{ ease: "easeOut" }}
                className="h-full bg-amber"
              />
            </div>
            <span>{Math.round((visibleLines.length / lines.length) * 100)}%</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative" style={{ width: size, height: size }}>
        <motion.svg
          viewBox="0 0 32 32"
          width={size}
          height={size}
          initial={{ rotate: -90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <defs>
            <linearGradient id="lg" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#FF9F0A" />
              <stop offset="100%" stopColor="#00D1FF" />
            </linearGradient>
          </defs>
          <rect
            x="2"
            y="2"
            width="28"
            height="28"
            fill="none"
            stroke="url(#lg)"
            strokeWidth="1.4"
          />
          <path
            d="M8 12 H24 M8 16 H24 M8 20 H18"
            stroke="#FF9F0A"
            strokeWidth="1.4"
            strokeLinecap="square"
          />
          <circle cx="22" cy="20" r="1.6" fill="#00D1FF" />
        </motion.svg>
      </div>
      <div className="leading-none">
        <div className="font-mono text-[15px] tracking-[0.18em] text-foreground">OMNIDB</div>
        <div className="font-mono text-[9px] tracking-[0.32em] text-amber mt-1">ENGINE</div>
      </div>
    </div>
  );
}
