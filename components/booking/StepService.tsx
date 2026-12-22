"use client";

import { motion } from "framer-motion";
import { services, formatPrice, type ServiceId } from "@/lib/services";
import { cn } from "@/lib/cn";

type Props = { value: ServiceId | null; onChange: (id: ServiceId) => void };

export function StepService({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Çekim türü" className="grid gap-3 md:grid-cols-3">
      {services.map((s) => {
        const active = value === s.id;
        return (
          <button
            key={s.id}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.id)}
            className={cn(
              "relative flex flex-col items-start rounded-[8px] border p-6 text-left transition-colors duration-300 active:scale-[0.99]",
              active ? "border-gold bg-gold/[0.06]" : "border-line bg-raised/40 hover:border-bone/25",
            )}
          >
            <span className="flex w-full items-center justify-between">
              <span className="font-display text-2xl text-bone">{s.name}</span>
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-full border transition-colors",
                  active ? "border-gold" : "border-bone/30",
                )}
                aria-hidden
              >
                {active && (
                  <motion.span
                    layoutId="service-dot"
                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                    className="size-2.5 rounded-full bg-gold"
                  />
                )}
              </span>
            </span>
            <span className="mt-2 text-sm text-smoke">{s.duration}</span>
            <span className="mt-6 font-display text-3xl font-light tabular-nums text-bone">{formatPrice(s.price)}</span>
          </button>
        );
      })}
    </div>
  );
}
