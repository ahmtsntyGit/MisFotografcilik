"use client";

import Image, { getImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import type { Photo } from "@/lib/photos";
import { lockScroll } from "@/lib/scroll";

type Props = { photos: Photo[]; index: number | null; onChange: (i: number | null) => void };

const LIGHTBOX_QUALITY = 85;
const LIGHTBOX_SIZES = "100vw";
const preloaded = new Set<string>();

/**
 * Büyük görseli lightbox açılmadan önce indirip çözer (hover/dokunma anında çağrılır).
 * Aynı srcset + sizes kullanıldığı için tarayıcı açılışta önbellekten okur;
 * böylece indirme ve decode açılış animasyonunun ortasına denk gelmez.
 */
export function preloadLightboxImage(photo: Photo) {
  if (preloaded.has(photo.id)) return;
  preloaded.add(photo.id);
  const { props } = getImageProps({
    src: photo.src,
    alt: "",
    fill: true,
    quality: LIGHTBOX_QUALITY,
    sizes: LIGHTBOX_SIZES,
  });
  const img = new window.Image();
  if (props.sizes) img.sizes = props.sizes;
  if (props.srcSet) img.srcset = props.srcSet;
  img.src = props.src;
  img.decode?.().catch(() => {});
}

const slide = {
  enter: (dir: number) => ({ x: dir * 80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -80, opacity: 0 }),
};

/** Tam ekran görüntüleyici: ok tuşları, Esc, kaydırma (swipe) ve odak yönetimi. */
export function Lightbox({ photos, index, onChange }: Props) {
  const open = index !== null;
  const [dir, setDir] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const go = useCallback(
    (step: number) => {
      if (index === null) return;
      setDir(step);
      onChange((index + step + photos.length) % photos.length);
    },
    [index, photos.length, onChange],
  );
  const close = useCallback(() => onChange(null), [onChange]);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    lockScroll(true);
    closeRef.current?.focus();
    return () => {
      lockScroll(false);
      lastFocus.current?.focus();
    };
  }, [open]);

  // Komşu kareleri hazırla: ileri/geri geçişte de bekleme olmasın
  useEffect(() => {
    if (index === null || photos.length < 2) return;
    preloadLightboxImage(photos[(index + 1) % photos.length]);
    preloadLightboxImage(photos[(index - 1 + photos.length) % photos.length]);
  }, [index, photos]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Tab") {
        // Odak diyaloğun dışına çıkmasın
        const nodes = document.querySelectorAll<HTMLElement>("#lightbox button");
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go, close]);

  // Kaydırmanın hızına göre karar ver: kısa ama hızlı bir fırlatma da sayfayı çevirir
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const projected = info.offset.x + info.velocity.x * 0.2;
    if (projected < -120) go(1);
    else if (projected > 120) go(-1);
  };

  const photo = index !== null ? photos[index] : null;

  return (
    <AnimatePresence>
      {open && photo && (
        <motion.div
          id="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${photo.title}, ${index! + 1} / ${photos.length}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[70] flex flex-col overscroll-contain bg-ink/[0.97]"
        >
          <div className="flex items-center justify-between px-[var(--spacing-gutter)] py-5">
            <p className="text-sm tabular-nums text-smoke">
              {index! + 1} / {photos.length}
            </p>
            <button
              ref={closeRef}
              onClick={close}
              className="min-h-11 rounded-full px-4 text-sm text-bone/80 transition-colors hover:text-bone"
            >
              Kapat
            </button>
          </div>

          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={photo.id}
                custom={dir}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", bounce: 0, duration: 0.55 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={onDragEnd}
                className="absolute inset-0 touch-pan-y px-[var(--spacing-gutter)]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  quality={LIGHTBOX_QUALITY}
                  sizes={LIGHTBOX_SIZES}
                  draggable={false}
                  className="pointer-events-none select-none object-contain"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between gap-6 px-[var(--spacing-gutter)] py-6">
            <button onClick={() => go(-1)} className="min-h-11 rounded-full border border-line px-5 text-sm text-bone/80 hover:border-bone/40">
              Önceki
            </button>
            <p className="truncate text-center font-display text-xl text-bone md:text-2xl">{photo.title}</p>
            <button onClick={() => go(1)} className="min-h-11 rounded-full border border-line px-5 text-sm text-bone/80 hover:border-bone/40">
              Sonraki
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
