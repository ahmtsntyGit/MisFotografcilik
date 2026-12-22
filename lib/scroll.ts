"use client";

import type Lenis from "lenis";

/** Lenis örneğini her yerden erişilebilir tutar (SmoothScroll kurar). */
let lenis: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

/** #id'ye yumuşak kaydırır; Lenis yoksa (reduced motion) tarayıcıya bırakır. */
export function scrollToId(id: string, offset = -24) {
  const el = document.getElementById(id.replace(/^#/, ""));
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.4 });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y });
  }
  // Klavye kullanıcıları için odak hedef bölüme taşınır
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export const lockScroll = (locked: boolean) => {
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
};
