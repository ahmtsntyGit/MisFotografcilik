"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useFinePointer, usePrefersReducedMotion } from "@/hooks/useMedia";

type Mode = "default" | "hover" | "view";

/**
 * Nokta + arkadan gelen halka. Bağlantı ve butonlarda büyür,
 * data-cursor="view" olan görsellerde "Gör" yazar. Dokunmatikte kapalı.
 *
 * Durum React state'inde değil, kökteki data-mode/data-visible özniteliklerinde tutulur:
 * imleç her öğe değiştirdiğinde React yeniden render etmesin (kaydırırken takılma yapıyordu).
 * Görünüm farkları globals.css'teki .cursor-* kurallarında.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || !root.current) return;
    const el = root.current;
    document.documentElement.classList.add("has-cursor");

    const dx = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3.out" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3.out" });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.55, ease: "power3.out" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.55, ease: "power3.out" });

    let mode: Mode = "default";
    let shown = false;
    const setMode = (m: Mode) => {
      if (m === mode) return;
      mode = m;
      el.dataset.mode = m;
    };
    const setShown = (v: boolean) => {
      if (v === shown) return;
      shown = v;
      el.dataset.visible = String(v);
    };

    const move = (e: PointerEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      setShown(true);
    };
    const over = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("[data-cursor='view']")) setMode("view");
      else if (t.closest("a, button, [role='button'], input, select, textarea, label")) setMode("hover");
      else setMode("default");
    };
    const leave = () => setShown(false);

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={root} aria-hidden data-mode="default" data-visible="false" className="cursor-root pointer-events-none fixed inset-0 z-[95]">
      <div ref={dot} className="absolute left-0 top-0">
        <div className="cursor-dot rounded-full bg-gold" />
      </div>
      <div ref={ring} className="absolute left-0 top-0">
        <div className="cursor-ring flex items-center justify-center rounded-full border">
          <span className="cursor-label font-display text-[6px] italic text-ink">Gör</span>
        </div>
      </div>
    </div>
  );
}
