"use client";

import { motion } from "framer-motion";
import { services, formatPrice } from "@/lib/services";
import { useApp } from "@/components/providers/AppProviders";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TiltCard } from "@/components/ui/TiltCard";
import { cn } from "@/lib/cn";

export function Services() {
  const { bookService } = useApp();

  return (
    <section id="paketler" aria-labelledby="paketler-baslik" className="border-t border-line py-[var(--spacing-section)]">
      <div className="container-x">
        <SectionHeader
          id="paketler-baslik"
          kicker="Paketler"
          title="Size uygun çekimi seçin"
          intro="Fiyatlara KDV dahildir. Paketin dışında bir şey mi istiyorsunuz? Randevu notuna yazın, birlikte kuralım."
          align="center"
        />

        <ul className="mt-16 grid gap-6 lg:mt-20 lg:grid-cols-3 lg:items-stretch">
          {services.map((s, i) => (
            <motion.li
              key={s.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -15% 0px" }}
              transition={{ type: "spring", bounce: 0, duration: 1, delay: i * 0.08 }}
              className={cn(s.featured && "lg:-my-5")}
            >
              <TiltCard
                className={cn(
                  "flex flex-col rounded-[10px] border p-8 md:p-10",
                  s.featured ? "border-gold/50 bg-raised shadow-[0_30px_80px_-30px_rgb(201_168_106/0.35)]" : "border-line bg-surface",
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-3xl text-bone">{s.name}</h3>
                  {s.featured && (
                    <span className="shrink-0 rounded-full bg-gold px-3 py-1 text-xs font-medium text-ink">En popüler</span>
                  )}
                </div>
                <p className="mt-3 text-smoke">{s.summary}</p>

                <p className="mt-8 flex items-baseline gap-2">
                  <span className="font-display text-5xl font-light tabular-nums text-bone">{formatPrice(s.price)}</span>
                  <span className="text-sm text-smoke">/ {s.duration}</span>
                </p>

                <ul className="mt-8 flex-1 space-y-3 border-t border-line pt-8 text-[0.95rem] text-bone/85">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex gap-3">
                      <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-gold" aria-hidden>
                        <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      </svg>
                      {d}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => bookService(s.id)}
                  className={cn(
                    "mt-10 min-h-12 rounded-full text-[0.95rem] font-medium transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.98]",
                    s.featured ? "bg-gold text-ink hover:bg-gold-soft" : "border border-bone/20 text-bone hover:border-gold hover:text-gold",
                  )}
                >
                  Bu paketi seç
                </button>
              </TiltCard>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
