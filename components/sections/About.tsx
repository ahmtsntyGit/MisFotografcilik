"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { aboutPhoto } from "@/lib/photos";

const lines = [
  "Sekiz yıl önce bir arkadaşımın düğününde,",
  "elimde ödünç bir makineyle başladım.",
  "O günden beri aynı şeyi arıyorum:",
  "poz verilmemiş, tekrar edilemeyen an.",
];

const stats = [
  { value: 500, suffix: "+", label: "Tamamlanan çekim" },
  { value: 8, suffix: "", label: "Yıllık deneyim" },
  { value: 120, suffix: "+", label: "Düğün hikâyesi" },
  { value: 4.9, suffix: "", label: "Ortalama müşteri puanı", decimals: 1 },
];

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-about-img]",
          { yPercent: -10 },
          { yPercent: 10, ease: "none", scrollTrigger: { trigger: "[data-about-frame]", start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.from("[data-line]", {
          yPercent: 105,
          duration: 1.3,
          stagger: 0.1,
          scrollTrigger: { trigger: "[data-lines]", start: "top 80%", once: true },
        });
        gsap.from("[data-about-fade]", {
          opacity: 0,
          y: 16,
          duration: 1,
          stagger: 0.1,
          scrollTrigger: { trigger: "[data-lines]", start: "top 70%", once: true },
        });
      });

      // Sayaçlar: hareket azaltmada doğrudan son değeri gösterir
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals ?? 0);
        const fmt = (v: number) => v.toLocaleString("tr-TR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
        if (reduced) {
          el.textContent = fmt(target);
          return;
        }
        const o = { v: 0 };
        el.textContent = fmt(0);
        gsap.to(o, {
          v: target,
          duration: 2.2,
          ease: "power3.out",
          onUpdate: () => {
            el.textContent = fmt(o.v);
          },
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="hakkimda" aria-labelledby="hakkimda-baslik" className="py-[var(--spacing-section)]">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 xl:col-span-4">
          <div data-about-frame className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-surface">
            <div data-about-img className="absolute inset-[-12%_0] will-change-transform">
              <Image src={aboutPhoto.src} alt={aboutPhoto.alt} fill sizes="(min-width: 1024px) 40vw, 92vw" className="object-cover" />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center lg:col-span-7 lg:col-start-6 xl:col-span-7 xl:col-start-6 xl:pl-6">
          <p data-about-fade className="kicker mb-6">
            Hakkımda
          </p>
          <h2 id="hakkimda-baslik" data-lines className="display-md text-bone lg:text-[clamp(1.9rem,2.55vw,2.6rem)]">
            <span className="sr-only">{lines.join(" ")}</span>
            {lines.map((l) => (
              <span key={l} aria-hidden className="mask-line max-lg:inline max-lg:overflow-visible">
                <span data-line className="max-lg:inline lg:block">
                  {l}{" "}
                </span>
              </span>
            ))}
          </h2>
          <p data-about-fade className="mt-8 max-w-lg text-lg leading-relaxed text-smoke">
            Çekimlerin çoğunda yönlendirmekten çok bekliyorum. Işığı ve mekânı önceden kuruyorum, sonra kenara çekilip
            sizin doğal hâlinizi kaydediyorum. Her işi baştan sona tek başıma teslim ediyorum: seçki, rötuş, albüm.
          </p>

          <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-line pt-10">
            {stats.map((s) => (
              <div key={s.label} data-about-fade>
                <dt className="text-sm text-smoke">{s.label}</dt>
                <dd className="mt-1 font-display text-5xl font-light tabular-nums text-bone md:text-6xl">
                  <span data-count={s.value} data-decimals={s.decimals ?? 0}>
                    {s.value.toLocaleString("tr-TR", { minimumFractionDigits: s.decimals ?? 0 })}
                  </span>
                  <span className="text-gold">{s.suffix}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
