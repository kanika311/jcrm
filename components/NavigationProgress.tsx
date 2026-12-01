"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const visibleRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const safetyRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (safetyRef.current) {
      window.clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
  };

  // Finish progress whenever route or search params finish changing
  useEffect(() => {
    clearTimers();
    if (visibleRef.current) {
      setProgress(100);
      const hideTimer = window.setTimeout(() => {
        visibleRef.current = false;
        setVisible(false);
        setProgress(0);
      }, 220);
      return () => window.clearTimeout(hideTimer);
    }
  }, [pathname, searchParams]);

  // Listen for internal link clicks & custom navigation start events
  useEffect(() => {
    const startProgress = () => {
      clearTimers();
      visibleRef.current = true;
      setVisible(true);
      setProgress(22);

      timerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 88) return prev;
          const step = prev < 50 ? 12 : prev < 75 ? 5 : 1.5;
          return Math.min(88, prev + step);
        });
      }, 180);

      // Never leave bar stuck if navigation is aborted/cancelled
      safetyRef.current = window.setTimeout(() => {
        clearTimers();
        visibleRef.current = false;
        setVisible(false);
        setProgress(0);
      }, 12000);
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        const currentFull = window.location.pathname + window.location.search;
        const destFull = dest.pathname + dest.search;
        if (destFull === currentFull) return;
        startProgress();
      } catch {
        // Ignore malformed URLs
      }
    };

    const handleCustomStart = () => startProgress();

    document.addEventListener("click", handleClick, true);
    window.addEventListener("jcrm-nav-start", handleCustomStart);
    return () => {
      clearTimers();
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("jcrm-nav-start", handleCustomStart);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-[999999] pointer-events-none bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#0055FF] via-sky-400 to-[#0055FF] shadow-[0_0_10px_#0055FF] transition-all duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export default function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
