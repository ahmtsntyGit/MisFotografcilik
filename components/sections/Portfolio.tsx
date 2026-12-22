"use client";

import Image from "next/image";
import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { AnimatePresence, motion } from "framer-motion";
import { categories, portfolio, type Category, type Photo } from "@/lib/photos";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Lightbox, preloadLightboxImage } from "@/components/ui/Lightbox";
import { cn } from "@/lib/cn";

const spring = { type: "spring" as const, bounce: 0, duration: 0.7 };
const reveal = [0.76, 0, 0.24, 1] as const;

function useColumnCount() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("resize", cb);
      return () => window.removeEventListener("resize", cb);
    },
    () => (window.innerWidth >= 1024 ? 3 : 2),
    () => 3,
  );
}

type Placed = { photo: Photo; col: number; row: number; ratioAbove: number };

/**
 * Fotoğrafları en kısa sütuna ekleyerek dengeli bir masonry kurar. Sonuç ölçüm gerektirmez:
 * her karenin yeri "üstündeki karelerin en/boy oranları toplamı" ve "üstündeki kare sayısı"
 * ile ifade edilir; piksel karşılığı CSS'te container genişliğinden (cqw) hesaplanır.
 */
function placeItems(items: Photo[], count: number) {
  const ratios = new Array(count).fill(0);
  const rows = new Array(count).fill(0);
  const placed: Placed[] = [];
  for (const photo of items) {
    const col = ratios.indexOf(Math.min(...ratios));
    placed.push({ photo, col, row: rows[col], ratioAbove: ratios[col] });
    ratios[col] += photo.height / photo.width;
    rows[col] += 1;
  }
  // Galeri yüksekliği = en uzun sütun
  let tallest = 0;
  for (let i = 1; i < count; i++) if (ratios[i] + rows[i] * 1e-6 > ratios[tallest] + rows[tallest] * 1e-6) tallest = i;
  return { placed, height: { ratio: ratios[tallest], rows: rows[tallest] } };
}

export function Portfolio() {
  const [filter, setFilter] = useState<Category | "tumu">("tumu");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const count = useColumnCount();

  const items = useMemo(() => (filter === "tumu" ? portfolio : portfolio.filter((p) => p.category === filter)), [filter]);
  const openPhoto = useCallback((i: number) => setOpenIndex(i), []);

  // Galeri yüksekliği değişti: alttaki bölümlerin kaydırma tetikleyicilerini yeniden hesapla.
  // refresh tüm sayfayı ölçen pahalı bir iş; yalnızca yükseklik gerçekten değiştiyse,
  // geçiş animasyonu bittikten sonra ve tarayıcı boştayken çalışır.
  const sectionRef = useRef<HTMLElement>(null);
  const lastHeight = useRef(0);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (!lastHeight.current) lastHeight.current = el.offsetHeight;
    let idle: number | undefined;
    const t = setTimeout(() => {
      const run = () => {
        const h = el.offsetHeight;
        if (Math.abs(h - lastHeight.current) < 2) return;
        lastHeight.current = h;
        ScrollTrigger.refresh();
      };
      idle = "requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 1000 }) : (setTimeout(run, 0) as unknown as number);
    }, 800);
    return () => {
      clearTimeout(t);
      if (idle !== undefined && "cancelIdleCallback" in window) cancelIdleCallback(idle);
    };
  }, [items, count]);

  return (
    <section ref={sectionRef} id="portfolyo" aria-labelledby="portfolyo-baslik" className="py-[var(--spacing-section)]">
      <div className="container-x">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            id="portfolyo-baslik"
            kicker="Portfolyo"
            title="Seçilmiş çalışmalar"
            intro="Son iki yılda çektiğim işlerden bir seçki. Bir kareye dokunun, tam ekranda açılsın."
          />

          <div role="group" aria-label="Kategoriye göre filtrele" className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = filter === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setFilter(c.id)}
                  aria-pressed={active}
                  className={cn(
                    "relative min-h-11 rounded-full px-5 text-sm transition-colors duration-300",
                    active ? "text-ink" : "text-bone/70 hover:text-bone",
                  )}
                >
                  {active && (
                    <motion.span layoutId="filter-pill" transition={spring} className="absolute inset-0 rounded-full bg-bone" />
                  )}
                  <span className="relative">{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {items.length} çalışma gösteriliyor
        </p>

        <Gallery items={items} count={count} onOpen={openPhoto} />
      </div>

      <Lightbox photos={items} index={openIndex} onChange={setOpenIndex} />
    </section>
  );
}

type GalleryProps = { items: Photo[]; count: number; onOpen: (i: number) => void };

/** Sütun genişliği: (kap genişliği − aradaki boşluklar) / sütun sayısı */
const COL_W = "((100cqw - (var(--cols) - 1) * var(--g)) / var(--cols))";

/**
 * Masonry ızgara. Tüm kareler tek bir listede, mutlak konumlu durur; konumları transform ile
 * verilir. Filtre değişince kareler yeniden oluşturulmaz (görsel yeniden çözülmez, açılış
 * animasyonu tekrar oynamaz), sadece transform'ları değişir ve CSS geçişi ekran kartında kayar.
 * Eski sütun başına liste + Framer layout yapısı her filtrede tüm kareleri ölçüp yeniden
 * kuruyordu; filtre takılmasının nedeni buydu.
 *
 * memo'lu: lightbox açılıp kapanınca yeniden render olmaz.
 */
const Gallery = memo(function Gallery({ items, count, onOpen }: GalleryProps) {
  const { placed, height } = useMemo(() => placeItems(items, count), [items, count]);
  return (
    // Dış kap genişlik kaynağıdır (cqw buna göre); yükseklik iç kapta, çünkü bir öğe
    // kendi container'ının cqw'sini kullanamaz.
    <div className="mt-14 [--g:12px] [container-type:inline-size] md:[--g:24px]" style={{ "--cols": count } as React.CSSProperties}>
    <div
      className="relative"
      style={{ height: `calc(${COL_W} * ${height.ratio} + ${Math.max(0, height.rows - 1)} * var(--g))` }}
    >
      <AnimatePresence initial={false}>
        {placed.map(({ photo: p, col, row, ratioAbove }) => (
          <motion.figure
            key={p.id}
            // Yalnızca opacity: Framer bunu tarayıcının kendi animasyon motoruna (WAAPI) devreder,
            // ana iş parçacığında kare kare hesaplanmaz. scale eklemek her karede katman yeniden kurduruyordu.
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.5, delay: 0.15 } }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            className="absolute left-0 top-0 transition-[translate] duration-700 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
            style={{
              width: `calc(${COL_W})`,
              // translate (transform değil): Framer'ın scale animasyonuyla çakışmaz
              translate: `calc((${COL_W} + var(--g)) * ${col}) calc(${COL_W} * ${ratioAbove} + var(--g) * ${row})`,
            }}
          >
            <button
              data-cursor="view"
              onPointerEnter={() => preloadLightboxImage(p)}
              onPointerDown={() => preloadLightboxImage(p)}
              onClick={() => onOpen(items.indexOf(p))}
              aria-label={`${p.title}, büyük göster`}
              className="group relative block w-full overflow-hidden rounded-[6px] bg-surface"
              style={{ aspectRatio: `${p.width} / ${p.height}` }}
            >
              {/* Açılış: fotoğraf hafif büyükten yerine oturur, üstündeki örtü yukarı çekilir.
                  Sadece transform kullanır (clip-path her karede 4K görseli yeniden boyuyordu). */}
              <motion.div
                className="absolute inset-0"
                initial={{ scale: 1.18 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "0px 0px -12% 0px" }}
                transition={{ duration: 1.5, ease: reveal }}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, 48vw"
                  className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
                />
              </motion.div>
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-0 origin-top bg-surface"
                initial={{ scaleY: 1 }}
                whileInView={{ scaleY: 0 }}
                viewport={{ once: true, margin: "0px 0px -12% 0px" }}
                transition={{ duration: 1.3, ease: reveal }}
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-left">
                <span className="translate-y-3 opacity-0 transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <span className="block font-display text-2xl text-bone">{p.title}</span>
                  <span className="text-sm text-bone/70">{categories.find((c) => c.id === p.category)?.label}</span>
                </span>
              </span>
            </button>
          </motion.figure>
        ))}
      </AnimatePresence>
    </div>
    </div>
  );
});
