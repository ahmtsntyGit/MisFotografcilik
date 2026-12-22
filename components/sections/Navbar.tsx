"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { site } from "@/lib/site";
import { lockScroll, scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/cn";
import { useApp } from "@/components/providers/AppProviders";

const spring = { type: "spring" as const, bounce: 0, duration: 0.5 };

export function Navbar() {
  const { introDone } = useApp();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    // Aşağı inerken gizle, yukarı çıkarken göster; en üstte her zaman görünür
    if (!open) setHidden(y > 240 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    // Menü kapanış animasyonu kaydırmayı kilitlemesin
    requestAnimationFrame(() => scrollToId(href));
  };

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -100 : 0, opacity: introDone ? 1 : 0 }}
        transition={introDone && !hidden ? { ...spring, delay: scrolled ? 0 : 0.9 } : spring}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          className={cn(
            "glass border-b transition-[background-color,border-color,backdrop-filter] duration-500",
            // Bulanıklık yarıçapı maliyeti doğrudan artırır: kaydırırken her karede yeniden hesaplanır.
            // sm (4px) + daha koyu zemin aynı cam etkisini çok daha ucuza verir.
            scrolled ? "border-line bg-ink/85 backdrop-blur-sm" : "border-transparent bg-transparent",
          )}
        >
          <nav aria-label="Ana menü" className="container-x flex h-[72px] items-center justify-between gap-6">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                go("#top");
              }}
              translate="no"
              className="font-display text-2xl font-normal tracking-[-0.01em] text-bone"
            >
              {site.name.split(" ")[0]}
              <span className="ml-1.5 text-smoke italic">{site.name.split(" ").slice(1).join(" ")}</span>
            </a>

            <ul className="hidden items-center gap-9 md:flex">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.href);
                    }}
                    className="link-underline text-sm text-bone/80 transition-colors hover:text-bone"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              <button
                onClick={() => go("#randevu")}
                className="hidden min-h-11 rounded-full border border-gold/60 px-5 text-sm text-gold transition-colors duration-300 hover:bg-gold hover:text-ink active:scale-[0.97] sm:inline-flex sm:items-center"
              >
                Randevu al
              </button>
              <button
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="mobil-menu"
                aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
                className="relative grid size-11 place-items-center md:hidden"
              >
                <span
                  className={cn(
                    "absolute h-px w-6 bg-bone transition-transform duration-500 ease-[var(--ease-out-expo)]",
                    open ? "rotate-45" : "-translate-y-[4px]",
                  )}
                />
                <span
                  className={cn(
                    "absolute h-px w-6 bg-bone transition-transform duration-500 ease-[var(--ease-out-expo)]",
                    open ? "-rotate-45" : "translate-y-[4px]",
                  )}
                />
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobil-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menü"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between overscroll-contain bg-surface px-[var(--spacing-gutter)] pb-10 pt-28 md:hidden"
          >
            <ul className="space-y-1">
              {[...site.nav, { label: "Randevu al", href: "#randevu" }].map((item, i) => (
                <li key={item.href} className="overflow-hidden">
                  <motion.a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.href);
                    }}
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%" }}
                    transition={{ duration: 0.8, delay: 0.15 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="block font-display text-[3.2rem] font-light leading-[1.1] tracking-[-0.02em] text-bone"
                  >
                    {item.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              className="space-y-1 text-smoke"
            >
              <a href={`mailto:${site.email}`} className="block">
                {site.email}
              </a>
              <a href={site.phoneHref} className="block">
                {site.phone}
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
