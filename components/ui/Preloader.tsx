"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { lockScroll } from "@/lib/scroll";
import { useApp } from "@/components/providers/AppProviders";
import { site } from "@/lib/site";

const SEEN_KEY = "miss-intro-seen";

/**
 * Açılış: logo + 0→100 sayaç, ardından perde yukarı çekilir.
 * Oturum başına bir kez oynar; hareket azaltmada hiç gösterilmez.
 */
export function Preloader() {
  const { finishIntro } = useApp();
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen = sessionStorage.getItem(SEEN_KEY) === "1";
      if (reduced || seen) {
        finishIntro();
        setGone(true);
        return;
      }
      lockScroll(true);
      const counter = { v: 0 };
      const num = root.current!.querySelector<HTMLElement>("[data-count]")!;

      const tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem(SEEN_KEY, "1");
          setGone(true);
        },
      });

      tl.from("[data-logo] > span", { yPercent: 110, duration: 1, stagger: 0.06, ease: "expo.out" })
        .to(
          counter,
          {
            v: 100,
            duration: 1.9,
            ease: "power2.inOut",
            onUpdate: () => {
              num.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0.1,
        )
        .to("[data-bar]", { scaleX: 1, duration: 1.9, ease: "power2.inOut" }, 0.1)
        .to("[data-fade]", { opacity: 0, y: -12, duration: 0.5, ease: "power2.in" }, ">-0.05")
        .add(() => {
          lockScroll(false);
          finishIntro();
        })
        .to(root.current, { yPercent: -100, duration: 1.15, ease: "expo.inOut" }, "<0.1")
        .to("[data-curtain-edge]", { scaleY: 0, duration: 1.15, ease: "expo.inOut" }, "<");
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[80] flex flex-col bg-ink will-change-transform"
      role="status"
      aria-live="polite"
      aria-label="Sayfa yükleniyor"
    >
      <div data-fade className="container-x flex flex-1 items-center justify-center">
        <p data-logo translate="no" className="mask-line display-lg flex gap-[0.18em] text-bone">
          {site.name.split(" ").map((w) => (
            <span key={w} className="inline-block">
              {w}
            </span>
          ))}
        </p>
      </div>
      <div data-fade className="container-x flex h-32 shrink-0 items-end justify-between pb-10 md:h-40">
        <span className="text-sm text-smoke">{site.city}</span>
        <span data-count className="font-display text-6xl leading-none font-light tabular-nums text-bone md:text-8xl">
          000
        </span>
      </div>
      <div data-fade className="h-px w-full bg-line">
        <div data-bar className="h-full origin-left scale-x-0 bg-gold" />
      </div>
      {/* Perdenin alt kenarındaki altın çizgi, kalkarken incelir */}
      <div data-curtain-edge className="absolute inset-x-0 top-full h-[8vh] origin-top bg-surface" aria-hidden />
    </div>
  );
}
