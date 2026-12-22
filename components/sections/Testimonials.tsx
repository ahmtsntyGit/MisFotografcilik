"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, type PanInfo } from "framer-motion";
import { testimonials } from "@/lib/testimonials";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { cn } from "@/lib/cn";

const AUTOPLAY_MS = 6000;

function Stars({ n }: { n: number }) {
  return (
    <p role="img" className="flex gap-1 text-gold" aria-label={`5 üzerinden ${n} yıldız`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={cn("size-4", i >= n && "opacity-25")} aria-hidden>
          <path fill="currentColor" d="M10 1.8l2.5 5.3 5.7.7-4.2 3.9 1.1 5.7L10 14.6l-5.1 2.8 1.1-5.7L1.8 7.8l5.7-.7z" />
        </svg>
      ))}
    </p>
  );
}

export function Testimonials() {
  const reduced = usePrefersReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [perView, setPerView] = useState(1);

  const maxIndex = Math.max(0, testimonials.length - perView);

  const snapTo = useCallback(
    (i: number, velocity = 0) => {
      const el = viewport.current;
      if (!el) return;
      const clamped = Math.max(0, Math.min(maxIndex, i));
      const card = el.querySelector<HTMLElement>("[data-card]");
      const gap = 24;
      const step = (card?.offsetWidth ?? 0) + gap;
      setIndex(clamped);
      animate(x, -clamped * step, { type: "spring", bounce: 0, duration: 0.7, velocity });
    },
    [maxIndex, x],
  );

  useEffect(() => {
    const update = () => setPerView(window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => snapTo(Math.min(index, maxIndex)), [perView]); // eslint-disable-line react-hooks/exhaustive-deps

  // Otomatik oynatma: üzerine gelince, odaklanınca, sürüklerken ve hareket azaltmada durur
  useEffect(() => {
    if (paused || stopped || reduced) return;
    const t = setTimeout(() => snapTo(index >= maxIndex ? 0 : index + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, stopped, reduced, maxIndex, snapTo]);

  // Hızlı bir fırlatma, kısa mesafede bile sonraki karta geçirir
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const card = viewport.current?.querySelector<HTMLElement>("[data-card]");
    const step = (card?.offsetWidth ?? 1) + 24;
    const projected = info.offset.x + info.velocity.x * 0.25;
    const moved = Math.round(-projected / step);
    snapTo(index + moved, info.velocity.x);
    setPaused(false);
  };

  return (
    <section id="yorumlar" aria-labelledby="yorumlar-baslik" className="overflow-hidden border-t border-line py-[var(--spacing-section)]">
      <div className="container-x">
        <SectionHeader id="yorumlar-baslik" kicker="Yorumlar" title="Çekimden sonra yazdıkları" />

        <div
          ref={viewport}
          className="mt-14"
          role="region"
          aria-roledescription="carousel"
          aria-label="Müşteri yorumları"
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <motion.ul
            style={{ x }}
            drag="x"
            dragConstraints={{ left: -10000, right: 0 }}
            dragElastic={0.12}
            dragMomentum={false}
            onDragStart={() => setPaused(true)}
            onDragEnd={onDragEnd}
            className="flex cursor-grab touch-pan-y gap-6 active:cursor-grabbing"
          >
            {testimonials.map((t, i) => (
              <li
                key={t.name}
                data-card
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${testimonials.length}`}
                aria-hidden={i < index || i >= index + perView}
                className="flex w-full shrink-0 flex-col justify-between rounded-[10px] border border-line bg-surface p-8 select-none sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)] md:p-10"
              >
                <div>
                  <Stars n={t.rating} />
                  <blockquote className="mt-6 font-display text-[1.55rem] leading-[1.3] text-bone">“{t.quote}”</blockquote>
                </div>
                <footer className="mt-10 border-t border-line pt-6">
                  <p className="text-bone">{t.name}</p>
                  <p className="text-sm text-smoke">{t.context}</p>
                </footer>
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="mt-10 flex items-center justify-between gap-6">
          <div className="flex gap-1" role="group" aria-label="Yorum seç">
            {Array.from({ length: maxIndex + 1 }, (_, i) => (
              <button
                key={i}
                onClick={() => snapTo(i)}
                aria-label={`${i + 1}. yoruma git`}
                aria-current={i === index}
                className="grid size-11 place-items-center"
              >
                <span
                  className={cn(
                    "block h-1 rounded-full transition-[width,background-color] duration-500",
                    i === index ? "w-8 bg-gold" : "w-2 bg-bone/25",
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {!reduced && (
              <button
                onClick={() => setStopped((s) => !s)}
                aria-pressed={stopped}
                className="min-h-11 rounded-full px-4 text-sm text-smoke transition-colors hover:text-bone"
              >
                {stopped ? "Otomatik oynat" : "Durdur"}
              </button>
            )}
            <button
              onClick={() => snapTo(index - 1)}
              disabled={index === 0}
              aria-label="Önceki yorum"
              className="grid size-11 place-items-center rounded-full border border-line text-bone hover:border-bone/40 disabled:opacity-30"
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            <button
              onClick={() => snapTo(index + 1)}
              disabled={index >= maxIndex}
              aria-label="Sonraki yorum"
              className="grid size-11 place-items-center rounded-full border border-line text-bone hover:border-bone/40 disabled:opacity-30"
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
