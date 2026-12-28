"use client";

import { useEffect, useState } from "react";

interface StickyHeaderFrameProps {
  children: React.ReactNode;
}

export function StickyHeaderFrame({ children }: StickyHeaderFrameProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 text-ivory border-b transition-all duration-300 ${
        scrolled
          ? "bg-navy/80 backdrop-blur-md border-ivory/15 shadow-sm"
          : "bg-navy border-ivory/10"
      }`}
    >
      {children}
    </header>
  );
}
