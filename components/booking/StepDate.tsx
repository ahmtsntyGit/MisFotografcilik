"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { addMonths, format, parseISO, startOfMonth } from "date-fns";
import { tr } from "date-fns/locale";
import { getMonthAvailability, type DayAvailability } from "@/lib/bookingService";
import type { ServiceId } from "@/lib/services";
import { Calendar } from "./Calendar";
import { cn } from "@/lib/cn";

type Props = {
  serviceId: ServiceId;
  date: string | null;
  time: string | null;
  onDate: (d: string) => void;
  onTime: (t: string) => void;
};

export function StepDate({ serviceId, date, time, onDate, onTime }: Props) {
  const [month, setMonth] = useState(() => startOfMonth(date ? parseISO(date) : new Date()));
  const [availability, setAvailability] = useState<DayAvailability[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setAvailability(null);
    setError(null);
    getMonthAvailability(month, serviceId)
      .then((a) => alive && setAvailability(a))
      .catch(() => alive && setError("Müsaitlik bilgisi alınamadı. Sayfayı yenileyip tekrar deneyin."));
    return () => {
      alive = false;
    };
  }, [month, serviceId]);

  const slots = availability?.find((d) => d.date === date)?.slots ?? [];
  const noneThisMonth = availability !== null && availability.every((d) => d.slots.length === 0);

  // Bu ay hiç boş gün kalmadıysa (ör. ay sonu) kullanıcıyı boş takvimle bekletme: bir kez sonraki aya geç
  const [autoAdvanced, setAutoAdvanced] = useState(false);
  useEffect(() => {
    if (noneThisMonth && !autoAdvanced && !date) {
      setAutoAdvanced(true);
      setMonth((m) => addMonths(m, 1));
    }
  }, [noneThisMonth, autoAdvanced, date]);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      <div>
        <Calendar month={month} onMonthChange={setMonth} availability={availability} selected={date} onSelect={onDate} />
        {error && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {error}
          </p>
        )}
        {noneThisMonth && <p className="mt-4 text-sm text-smoke">Bu ay boş gün kalmadı. Sonraki aya geçin.</p>}
      </div>

      <div className="lg:border-l lg:border-line lg:pl-14">
        <AnimatePresence mode="wait" initial={false}>
          {date ? (
            <motion.div
              key={date}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
              transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            >
              <p className="font-display text-2xl text-bone">
                {format(parseISO(date), "d MMMM, EEEE", { locale: tr })}
              </p>
              <p className="mt-1 text-sm text-smoke">Başlangıç saatini seçin.</p>
              <div role="radiogroup" aria-label="Saat seçin" className="mt-6 flex flex-wrap gap-2.5">
                {slots.map((s, i) => (
                  <motion.button
                    key={s}
                    role="radio"
                    aria-checked={time === s}
                    onClick={() => onTime(s)}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.4, delay: i * 0.04 }}
                    className={cn(
                      "min-h-11 min-w-[5.5rem] rounded-full border px-5 text-[0.95rem] tabular-nums transition-colors duration-200 active:scale-[0.97]",
                      time === s ? "border-gold bg-gold text-ink" : "border-line text-bone hover:border-bone/40",
                    )}
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
              {serviceId === "dugun" && (
                <p className="mt-6 max-w-xs text-sm leading-relaxed text-smoke">
                  Düğün paketi tüm günü kapsar; saati hazırlık başlangıcına göre birlikte netleştiririz.
                </p>
              )}
            </motion.div>
          ) : (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full min-h-40 items-center text-smoke"
            >
              Takvimden bir gün seçin; o günün boş saatleri burada görünecek.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
