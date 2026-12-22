"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis, scrollToId } from "@/lib/scroll";
import type { ServiceId } from "@/lib/services";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { isSoftwareRendering } from "@/lib/perf";
import { switchImagesToWebp } from "@/lib/imageLoader";

type AppState = {
  /** Preloader bitti mi? Hero animasyonları buna göre başlar. */
  introDone: boolean;
  finishIntro: () => void;
  /** Paketlerden seçilen hizmet; randevu akışı bununla başlar. */
  preselected: { id: ServiceId; nonce: number } | null;
  bookService: (id: ServiceId) => void;
};

const AppContext = createContext<AppState | null>(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp, AppProviders içinde kullanılmalı");
  return ctx;
};

export function AppProviders({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [introDone, setIntroDone] = useState(false);
  const [preselected, setPreselected] = useState<AppState["preselected"]>(null);

  // Lenis yumuşak kaydırma + ScrollTrigger senkronu. Hareket azaltmada kapalı.
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, autoRaf: false });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced]);

  // Kayarken hover'ı kapat: içerik imlecin altından geçtikçe her karede yeni hover
  // animasyonları (görsel büyütme, örtü, yazı) başlıyordu; ölçümde kaydırma takılmasının
  // ana nedeni buydu. Kaydırma durduktan 150ms sonra hover geri gelir.
  useEffect(() => {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (!timer) root.classList.add("is-scrolling");
      else clearTimeout(timer);
      timer = setTimeout(() => {
        root.classList.remove("is-scrolling");
        timer = undefined;
      }, 150);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
      root.classList.remove("is-scrolling");
    };
  }, []);

  // Yazılımsal çizimde (donanım hızlandırma kapalı) pahalı CSS efektleri globals.css'te .lite ile kapanır
  useEffect(() => {
    if (!isSoftwareRendering()) return;
    document.documentElement.classList.add("lite");
    switchImagesToWebp(); // AVIF çözmek işlemcide pahalı; bkz. lib/imageLoader.ts
  }, []);

  // Fontlar yüklenince tetikleyici konumlarını yeniden hesapla
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const finishIntro = useCallback(() => setIntroDone(true), []);
  const bookService = useCallback((id: ServiceId) => {
    setPreselected({ id, nonce: Date.now() });
    scrollToId("randevu");
  }, []);

  const value = useMemo(
    () => ({ introDone, finishIntro, preselected, bookService }),
    [introDone, finishIntro, preselected, bookService],
  );

  return (
    <AppContext.Provider value={value}>
      {/* Framer Motion: kullanıcı hareket azaltmayı seçtiyse transform animasyonlarını kapatır */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </AppContext.Provider>
  );
}
