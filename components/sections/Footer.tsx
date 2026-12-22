"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { instaStrip } from "@/lib/photos";
import { site } from "@/lib/site";
import { scrollToId } from "@/lib/scroll";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Büyük çağrı metni: harfler kaydırmayla birlikte yerine oturur
        gsap.fromTo(
          "[data-cta-char]",
          { yPercent: 100 },
          {
            yPercent: 0,
            ease: "none",
            stagger: 0.02,
            scrollTrigger: { trigger: "[data-cta]", start: "top 95%", end: "top 45%", scrub: 0.6 },
          },
        );
        // Instagram şeridi kaydırmayla yavaşça sola akar
        gsap.fromTo(
          "[data-strip]",
          { xPercent: 0 },
          { xPercent: -12, ease: "none", scrollTrigger: { trigger: "[data-strip]", start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    },
    { scope: root },
  );

  const cta = "Birlikte çalışalım";

  return (
    <footer ref={root} className="border-t border-line pt-[var(--spacing-section)]">
      <div className="container-x">
        <div data-cta className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="display-xl text-bone" aria-label={cta}>
            {cta.split(" ").map((word, wi) => (
              <span key={wi} aria-hidden className="mask-line mr-[0.22em] inline-flex last:mr-0">
                {word.split("").map((ch, ci) => (
                  <span key={ci} data-cta-char className="inline-block">
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </h2>
          <div className="flex flex-col items-start gap-4 lg:items-end lg:pb-4">
            <p className="max-w-xs text-smoke lg:text-right">Tarihiniz netleşmediyse de yazın; seçenekleri birlikte konuşalım.</p>
            <MagneticButton onClick={() => scrollToId("randevu")}>Randevu oluştur</MagneticButton>
          </div>
        </div>
      </div>

      {/* Instagram şeridi */}
      <div className="mt-[var(--spacing-section)] overflow-hidden">
        <a href={site.socials[0].href} target="_blank" rel="noreferrer" aria-label="Instagram'da daha fazla iş görün (yeni sekme)" className="group block">
          <div data-strip className="flex w-[112%] gap-1">
            {instaStrip.map((src) => (
              <div key={src} className="relative aspect-square flex-1 overflow-hidden bg-surface">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 14vw, 25vw"
                  className="object-cover opacity-70 grayscale transition-[opacity,filter,transform] duration-700 ease-[var(--ease-out-expo)] hover:scale-105 hover:opacity-100 hover:grayscale-0"
                />
              </div>
            ))}
          </div>
        </a>
      </div>

      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p translate="no" className="font-display text-3xl text-bone">
            {site.name.split(" ")[0]} <span className="italic text-smoke">{site.name.split(" ").slice(1).join(" ")}</span>
          </p>
          <p className="mt-3 max-w-xs text-sm text-smoke">{site.description}</p>
        </div>
        <nav aria-label="Alt menü">
          <h3 className="mb-4 text-sm text-dim">Sayfa</h3>
          <ul className="space-y-2">
            {[...site.nav, { label: "Randevu", href: "#randevu" }].map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(n.href);
                  }}
                  className="link-underline text-bone/85 hover:text-bone"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <address className="not-italic">
          <h3 className="mb-4 text-sm text-dim">İletişim</h3>
          <ul className="space-y-2 text-bone/85">
            <li>
              <a href={`mailto:${site.email}`} className="link-underline hover:text-bone">
                {site.email}
              </a>
            </li>
            <li>
              <a href={site.phoneHref} className="link-underline hover:text-bone">
                {site.phone}
              </a>
            </li>
            <li className="text-smoke">{site.address}</li>
            <li className="text-smoke">{site.hours}</li>
          </ul>
        </address>
        <div>
          <h3 className="mb-4 text-sm text-dim">Sosyal medya</h3>
          <ul className="space-y-2">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="link-underline text-bone/85 hover:text-bone">
                  {s.label}
                  <span className="sr-only"> (yeni sekmede açılır)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-x flex flex-col gap-2 border-t border-line py-8 text-sm text-dim sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}. Tüm hakları saklıdır.
        </p>
        <p>Fotoğraflar: Unsplash (örnek görseller)</p>
      </div>
    </footer>
  );
}
