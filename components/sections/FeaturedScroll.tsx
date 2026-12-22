"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { featured } from "@/lib/photos";
import { isSoftwareRendering } from "@/lib/perf";

/**
 * Masaüstü: bölüm sabitlenir, dikey kaydırma kartları sola taşır (GSAP pin + scrub).
 * Mobil / hareket azaltma: yerel yatay kaydırma, snap ile.
 */
export function FeaturedScroll() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;

        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none", // containerAnimation için zorunlu
          // Yazılımsal çizimde şeridi cihaz pikseline hizala: kesirli konumdaki görsel karoları
          // işlemcide filtreli (yavaş) çiziliyor, tam pikselde düz kopyalanıyor.
          ...(isSoftwareRendering() && {
            modifiers: { x: (v: string) => `${Math.round(parseFloat(v) * devicePixelRatio) / devicePixelRatio}px` },
          }),
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            // position: fixed'e geçip çıkmak her girişte/çıkışta ~1.0 düzen kayması (CLS)
            // sayılıyordu. Lenis kaydırmayı ana iş parçacığında sürdüğü için transform ile
            // sabitleme aynı karede güncellenir, titremez.
            pinType: "transform",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        // Her kartın içindeki görsel, kart ilerledikçe ters yönde hafifçe kayar.
        // Yazılımsal çizimde kapalı: yuvarlak köşeli kutuda kayan her görsel işlemcide ayrı
        // maskeleme istiyor; ölçümde bu bölümdeki uzun karelerin çoğu buradan geliyordu.
        if (!isSoftwareRendering()) gsap.utils.toArray<HTMLElement>("[data-card-img]").forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -8 },
            {
              xPercent: 8,
              ease: "none",
              scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            },
          );
        });

        gsap.to("[data-progress]", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-featured aria-labelledby="secki-baslik" className="relative overflow-hidden bg-surface lg:h-[100svh]">
      <div className="flex h-full flex-col justify-center py-24 lg:py-0">
        <div
          ref={track}
          className="no-scrollbar flex snap-x snap-mandatory items-center gap-5 overflow-x-auto px-[var(--spacing-gutter)] will-change-transform lg:snap-none lg:gap-10 lg:overflow-visible lg:pr-[20vw]"
        >
          <div className="w-[78vw] shrink-0 snap-start sm:w-[50vw] lg:w-[34vw]">
            <p className="kicker mb-5">Öne çıkanlar</p>
            <h2 id="secki-baslik" className="display-lg text-bone">
              Bu sezon en çok konuşulan kareler
            </h2>
            <p className="mt-6 max-w-sm text-smoke">
              Her biri ayrı bir günden, ayrı bir ışıktan. Kaydırdıkça bir sonraki hikâyeye geçin.
            </p>
          </div>

          {featured.map((f, i) => (
            <figure key={f.src} className="w-[78vw] shrink-0 snap-start sm:w-[50vw] lg:w-[min(38vw,640px)]">
              <div
                data-cursor="view"
                className={`relative overflow-hidden rounded-[6px] bg-raised ${i % 2 ? "aspect-[4/5]" : "aspect-[5/6] lg:aspect-[4/5] lg:translate-y-[6vh]"}`}
              >
                <div data-card-img className="absolute inset-[-8%] will-change-transform">
                  <Image src={f.src} alt={f.alt} fill sizes="(min-width: 1024px) 42vw, 80vw" className="object-cover" />
                </div>
              </div>
              <figcaption className={`mt-5 flex items-baseline justify-between gap-4 ${i % 2 ? "" : "lg:translate-y-[6vh]"}`}>
                <span className="font-display text-2xl text-bone">{f.title}</span>
                <span className="text-sm text-smoke">{f.meta}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="container-x mt-10 hidden lg:absolute lg:inset-x-0 lg:bottom-10 lg:block">
          <div className="h-px w-full bg-line">
            <div data-progress className="h-full origin-left scale-x-0 bg-gold" />
          </div>
        </div>
      </div>
    </section>
  );
}
