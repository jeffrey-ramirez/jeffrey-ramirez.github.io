"use client";

import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { type MouseEvent, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

const subscribe = () => () => {};

/** A little wall switch: flick it and the lights go off (or on). */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // Theme is unknown during SSR; render the switch in a neutral state until hydrated.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";

  // The new theme spreads out from the switch in a growing circle, like a reel transition.
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const next = isDark ? "light" : "dark";
    const apply = () => {
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
      flushSync(() => setTheme(next));
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) {
      apply();
      return;
    }

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      onClick={toggle}
      className="group relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-border-strong bg-surface-2 px-0.5 transition-colors hover:border-foreground/40"
    >
      <Sun size={11} aria-hidden className="absolute left-1.5 text-subtle" />
      <Moon size={11} aria-hidden className="absolute right-1.5 text-subtle" />
      <motion.span
        aria-hidden
        className="relative z-10 flex size-[22px] items-center justify-center rounded-full bg-foreground text-background shadow-sm"
        initial={false}
        animate={{ x: isDark ? 20 : 0 }}
        transition={{ type: "spring", stiffness: 600, damping: 30 }}
        whileTap={{ scale: 0.88 }}
      >
        {mounted ? isDark ? <Moon size={11} /> : <Sun size={11} /> : null}
      </motion.span>
    </button>
  );
}
