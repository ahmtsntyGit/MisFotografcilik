"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { heroPhoto } from "@/lib/photos";
import { site } from "@/lib/site";
import { scrollToId } from "@/lib/scroll";
import { isSoftwareRendering } from "@/lib/perf";
import { useApp } from "@/components/providers/AppProviders";
import { SplitWords } from "@/components/ui/SplitWords";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function Hero() {
  const { introDone } = useApp();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!introDone) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Yazılımsal çizimde tam ekran görselin her karede ölçeklenmesi ve kaydırmayla
        // taşınması kaydırmayı takıltıyor; giriş animasyonu kalır, süreklileri kapanır.
        const lite = isSoftwareRendering();
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        // y: 0 → CSS'teki başlangıç kaydırmasını (titreme önleyici) sıfırlar
        tl.fromTo("[data-word]", { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 1.5, stagger: 0.08 }, 0.15)
          .fromTo("[data-hero-fade]", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.7);
        // Yazılımsal çizimde görsel hiç ölçeklenmez: büyük görseli her karede işlemcide yeniden
        // örneklemek açılışta kare hızını yarıya indiriyordu (ölçüm: 2.5–5 sn arası 135 → 280 kare).
        // Perde yukarı çekilirken görsel zaten açığa çıkıyor, hareket hissi kaybolmuyor.
        if (lite) return;
        tl.fromTo("[data-hero-img]", { scale: 1.22 }, { scale: 1.06, duration: 2.6, ease: "power3.out" }, 0)
          .to("[data-hero-img]", { scale: 1, duration: 14, ease: "none" }); // yavaş Ken Burns

        // Kaydırınca görsel geride kalır, metin biraz daha hızlı çıkar
        gsap.to("[data-hero-parallax]", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-copy]", {
          yPercent: -25,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-word]", { yPercent: 0, y: 0 });
        gsap.fromTo("[data-hero-fade]", { opacity: 0 }, { opacity: 1, duration: 0.4 });
      });
    },
    { scope: root, dependencies: [introDone] },
  );

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-baslik"
      className="hero-init relative flex min-h-[100svh] items-end overflow-hidden pb-[12vh] pt-32 lg:items-center lg:pb-0"
    >
      {/* Görsel: mobilde tam ekran, masaüstünde sağda */}
      <div data-hero-parallax className="absolute inset-0 overflow-hidden lg:left-[38%]">
        {/* will-change yok: GSAP animasyon sürerken katmanı kendisi açıp kapatıyor. Kalıcı katman
            telefonda (3x piksel yoğunluğu) tam ekran büyütülmüş görseli sürekli bellekte tutup
            tüm sayfanın kaydırmasını takıltıyordu (6x yavaş CPU'da uzun kare 150 → ~10). */}
        <div data-hero-img className="absolute inset-0 origin-[60%_30%]">
          <Image
            src={heroPhoto.src}
            alt={heroPhoto.alt}
            fill
            priority
            quality={85}
            sizes="(min-width: 1024px) 62vw, 100vw"
            className="object-cover object-[50%_20%] grayscale-[0.92] contrast-[1.08] brightness-[0.85]"
          />
        </div>
        {/* Metnin okunması için sol ve alt koyulaştırma */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10 lg:bg-gradient-to-r lg:from-ink lg:via-ink/30 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div data-hero-copy className="container-x relative">
        <p data-hero-fade className="kicker mb-6 opacity-0">
          {site.city}, 2026
        </p>
        <h1 id="hero-baslik" className="display-xl max-w-[11ch] text-bone">
          <SplitWords text="Anları Sanata Dönüştürüyorum" />
        </h1>
        <p data-hero-fade className="mt-8 max-w-md text-lg leading-relaxed text-bone/75 opacity-0">
          Düğün, portre, ürün ve etkinlik fotoğrafçılığı. Işığı kuruyorum, gerisini sizin hikâyeniz yapıyor.
        </p>
        <div data-hero-fade className="mt-10 flex flex-wrap items-center gap-4 opacity-0">
          <MagneticButton onClick={() => scrollToId("randevu")}>Randevu oluştur</MagneticButton>
          <MagneticButton variant="outline" onClick={() => scrollToId("portfolyo")}>
            İşleri incele
          </MagneticButton>
        </div>
      </div>

      {/* Kaydırma göstergesi */}
      <button
        data-hero-fade
        onClick={() => scrollToId("portfolyo")}
        aria-label="Kaydır, portfolyoya in"
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-xs text-smoke opacity-0 md:flex"
      >
        <span>Kaydır</span>
        <span className="relative block h-14 w-px overflow-hidden bg-bone/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_2.2s_cubic-bezier(0.76,0,0.24,1)_infinite] bg-gold motion-reduce:animate-none" />
        </span>
      </button>
    </section>
  );
}
