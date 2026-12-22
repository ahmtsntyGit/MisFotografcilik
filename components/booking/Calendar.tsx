"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { tr } from "date-fns/locale";
import { dateKey } from "@/lib/availability";
import type { DayAvailability } from "@/lib/bookingService";
import { cn } from "@/lib/cn";

const WEEKDAYS = [
  { short: "Pzt", long: "Pazartesi" },
  { short: "Sal", long: "Salı" },
  { short: "Çar", long: "Çarşamba" },
  { short: "Per", long: "Perşembe" },
  { short: "Cum", long: "Cuma" },
  { short: "Cmt", long: "Cumartesi" },
  { short: "Paz", long: "Pazar" },
];

const MAX_MONTHS_AHEAD = 6;

type Props = {
  month: Date;
  onMonthChange: (m: Date) => void;
  availability: DayAvailability[] | null;
  selected: string | null;
  onSelect: (key: string) => void;
};

const capital = (s: string) => s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);

export function Calendar({ month, onMonthChange, availability, selected, onSelect }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  const [dir, setDir] = useState(1);
  const [focusKey, setFocusKey] = useState<string | null>(null);

  const thisMonth = startOfMonth(new Date());
  const canPrev = month > thisMonth;
  const canNext = month < addMonths(thisMonth, MAX_MONTHS_AHEAD);

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });
  const byKey = new Map(availability?.map((d) => [d.date, d.slots]) ?? []);
  const isAvailable = (k: string) => (byKey.get(k)?.length ?? 0) > 0;

  // Klavyede odaklanılacak gün: seçili gün > ilk müsait gün
  const firstAvailable = days.find((d) => isSameMonth(d, month) && isAvailable(dateKey(d)));
  const tabKey = focusKey ?? (selected && byKey.has(selected) ? selected : firstAvailable ? dateKey(firstAvailable) : null);

  useEffect(() => {
    if (focusKey) grid.current?.querySelector<HTMLButtonElement>(`[data-key="${focusKey}"]`)?.focus();
  }, [focusKey, availability]);

  const shift = (n: number) => {
    setDir(n);
    setFocusKey(null);
    onMonthChange(addMonths(month, n));
  };

  // Ok tuşları gün gün, yukarı/aşağı hafta hafta gezer; ay sınırında ay değişir
  const onKeyDown = (e: React.KeyboardEvent, d: Date) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = addDays(d, moves[e.key]);
    if (!isSameMonth(next, month)) {
      const step = next > month ? 1 : -1;
      if ((step > 0 && !canNext) || (step < 0 && !canPrev)) return;
      setDir(step);
      onMonthChange(startOfMonth(next));
    }
    setFocusKey(dateKey(next));
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => shift(-1)}
          disabled={!canPrev}
          aria-label="Önceki ay"
          className="grid size-11 place-items-center rounded-full border border-line text-bone transition-colors hover:border-bone/40 disabled:opacity-30"
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
            <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <h4 aria-live="polite" className="font-display text-2xl text-bone">
          {capital(format(month, "LLLL yyyy", { locale: tr }))}
        </h4>
        <button
          onClick={() => shift(1)}
          disabled={!canNext}
          aria-label="Sonraki ay"
          className="grid size-11 place-items-center rounded-full border border-line text-bone transition-colors hover:border-bone/40 disabled:opacity-30"
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
            <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      </div>

      <div role="grid" aria-label="Tarih seçin" className="select-none">
        <div role="row" className="grid grid-cols-7 pb-2">
          {WEEKDAYS.map((w) => (
            <span key={w.short} role="columnheader" aria-label={w.long} className="text-center text-xs text-dim">
              {w.short}
            </span>
          ))}
        </div>

        <div className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={format(month, "yyyy-MM")}
              ref={grid}
              custom={dir}
              initial={{ x: dir * 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: dir * -40, opacity: 0 }}
              transition={{ type: "spring", bounce: 0, duration: 0.45 }}
              className="grid grid-cols-7 gap-y-1"
            >
              {days.map((d) => {
                const k = dateKey(d);
                const inMonth = isSameMonth(d, month);
                if (!inMonth) return <span key={k} role="gridcell" aria-hidden className="aspect-square" />;
                const loading = availability === null;
                const avail = isAvailable(k);
                const isSel = selected === k;
                const slots = byKey.get(k)?.length ?? 0;
                return (
                  <span key={k} role="gridcell" className="grid place-items-center">
                    <button
                      data-key={k}
                      tabIndex={k === tabKey ? 0 : -1}
                      aria-disabled={loading || !avail}
                      onClick={() => {
                        setFocusKey(k);
                        if (!loading && avail) onSelect(k);
                      }}
                      onKeyDown={(e) => onKeyDown(e, d)}
                      aria-pressed={isSel}
                      aria-label={`${format(d, "d MMMM yyyy, EEEE", { locale: tr })}${
                        avail ? `, ${slots} boş saat` : ", müsait değil"
                      }`}
                      className={cn(
                        "relative grid aspect-square w-full max-w-12 place-items-center rounded-full text-[0.95rem] tabular-nums transition-colors duration-200",
                        avail && !isSel && "text-bone hover:bg-bone/10",
                        !avail && "text-dim/60 line-through decoration-dim/40",
                        isSel && "bg-gold font-medium text-ink",
                        loading && "animate-pulse",
                      )}
                    >
                      {format(d, "d")}
                      {isToday(d) && !isSel && <span aria-hidden className="absolute bottom-1.5 size-1 rounded-full bg-gold" />}
                    </button>
                  </span>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-smoke">
        <span className="flex items-center gap-2">
          <span className="size-1 rounded-full bg-gold" aria-hidden /> Bugün
        </span>
        <span className="flex items-center gap-2">
          <span className="text-dim line-through">12</span> Dolu ya da kapalı (Pazartesi)
        </span>
      </p>
      {selected && (
        <p className="sr-only" aria-live="polite">
          {format(parseISO(selected), "d MMMM EEEE", { locale: tr })} seçildi
        </p>
      )}
    </div>
  );
}
