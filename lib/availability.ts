/**
 * SAHTE (mock) müsaitlik verisi. Gerçek backend'e geçince bu dosya yerine
 * lib/bookingService.ts içindeki fonksiyonlar API'nizden veri çekecek.
 */
import { format, getDay } from "date-fns";

/** Stüdyonun gün içindeki başlangıç saatleri */
export const DAY_SLOTS = ["10:00", "12:00", "14:00", "16:00", "18:00"] as const;

/** Haftanın kapalı günleri (0 = Pazar, 1 = Pazartesi …) */
export const CLOSED_WEEKDAYS = [0];

/** Elle kapatılmış özel günler (tatil, başka bir iş vb.), "yyyy-MM-dd" */
export const BLOCKED_DATES: string[] = ["2026-12-31", "2027-01-01"];

/** Tarihten sabit bir sayı üretir: aynı gün her açılışta aynı doluluğu gösterir. */
function hashDate(d: Date) {
  let h = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Sahte doluluk dağılımı: günlerin ~%15'i tamamen dolu, ~%35'i yarı dolu
 * (1–2 saat alınmış), kalan ~%50'si tamamen boş. Hafta sonları biraz daha yoğun.
 */
export function mockTakenSlots(date: Date): string[] {
  const h = hashDate(date);
  const weekend = [0, 6].includes(getDay(date));
  const roll = h % 100;
  const fullUntil = weekend ? 22 : 12;
  const partialUntil = weekend ? 60 : 45;
  if (roll < fullUntil) return [...DAY_SLOTS];
  if (roll < partialUntil) {
    const count = 1 + ((h >>> 8) % 2);
    return DAY_SLOTS.filter((_, i) => ((h >>> (12 + i * 3)) & 7) < 3).slice(0, count);
  }
  return [];
}

export const dateKey = (d: Date) => format(d, "yyyy-MM-dd");

export const isClosedDay = (d: Date) =>
  CLOSED_WEEKDAYS.includes(getDay(d)) || BLOCKED_DATES.includes(dateKey(d));
