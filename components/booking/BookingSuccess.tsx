"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import type { Booking } from "@/lib/bookingService";
import { getService } from "@/lib/services";

const draw = { type: "spring" as const, bounce: 0, duration: 0.9 };

export function BookingSuccess({ booking, onReset }: { booking: Booking; onReset: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className="flex flex-col items-center py-6 text-center md:py-10">
      <svg viewBox="0 0 96 96" className="size-24" aria-hidden>
        <motion.circle
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="1.5"
          initial={{ pathLength: 0, rotate: -90 }}
          animate={{ pathLength: 1 }}
          transition={draw}
          style={{ originX: "50%", originY: "50%" }}
        />
        <motion.path
          d="M30 49l12 12 24-26"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ ...draw, delay: 0.45 }}
        />
      </svg>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", bounce: 0, duration: 0.8, delay: 0.7 }}
      >
        <h3 ref={heading} tabIndex={-1} className="mt-8 font-display text-4xl text-bone focus:outline-none md:text-5xl">
          Randevunuz alındı
        </h3>
        <p className="mx-auto mt-4 max-w-md text-smoke">
          {getService(booking.serviceId).name},{" "}
          {format(parseISO(booking.date), "d MMMM EEEE", { locale: tr })} saat {booking.time}. Onay için 24 saat içinde{" "}
          {booking.phone} numarasından size ulaşacağız.
        </p>
        <p className="mt-6 text-sm text-dim">
          Randevu numarası <span className="font-medium tabular-nums text-bone">{booking.id}</span>
        </p>
        <button
          onClick={onReset}
          className="mt-10 min-h-12 rounded-full border border-bone/20 px-7 text-[0.95rem] text-bone transition-colors hover:border-gold hover:text-gold"
        >
          Yeni randevu oluştur
        </button>
      </motion.div>
    </div>
  );
}
