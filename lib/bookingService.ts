/**
 * Randevu servisi. Arayüz SADECE bu dosyadaki async fonksiyonları kullanır.
 * Gerçek bir backend'e geçmek için fonksiyonların içini fetch() çağrılarıyla
 * değiştirmeniz yeterli; imzalar (parametre ve dönüş tipleri) aynı kalmalı.
 *
 *   getMonthAvailability → GET  /api/availability?month=2027-01&service=dugun
 *   createBooking        → POST /api/bookings
 */
import { eachDayOfInterval, endOfMonth, isBefore, startOfDay, startOfMonth } from "date-fns";
import { DAY_SLOTS, dateKey, isClosedDay, mockTakenSlots } from "./availability";
import { getService, type ServiceId } from "./services";

export type DayAvailability = { date: string; slots: string[] };

export type BookingInput = {
  serviceId: ServiceId;
  date: string; // yyyy-MM-dd
  time: string; // HH:mm
  name: string;
  phone: string;
  email: string;
  note?: string;
};

export type Booking = BookingInput & { id: string; createdAt: string; status: "beklemede" };

const STORAGE_KEY = "miss-bookings";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function readBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as Booking[];
  } catch {
    return [];
  }
}

function slotsFor(date: Date, serviceId: ServiceId, saved: Booking[]): string[] {
  const today = startOfDay(new Date());
  if (isBefore(date, today) || isClosedDay(date)) return [];

  const key = dateKey(date);
  const taken = new Set([
    ...mockTakenSlots(date),
    ...saved.filter((b) => b.date === key).map((b) => b.time),
  ]);
  // Gün boyu süren çekim yalnızca tamamen boş günlerde, sabah başlar.
  if (getService(serviceId).slotHours >= 8) return taken.size === 0 ? ["10:00"] : [];
  return DAY_SLOTS.filter((s) => !taken.has(s));
}

/** Verilen ayın her günü için boş saatleri döndürür. */
export async function getMonthAvailability(month: Date, serviceId: ServiceId): Promise<DayAvailability[]> {
  await wait(250);
  const saved = readBookings();
  return eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) }).map((d) => ({
    date: dateKey(d),
    slots: slotsFor(d, serviceId, saved),
  }));
}

/** Randevuyu kaydeder. Şimdilik tarayıcının localStorage'ına yazar. */
export async function createBooking(input: BookingInput): Promise<Booking> {
  await wait(1200);
  const saved = readBookings();
  if (saved.some((b) => b.date === input.date && b.time === input.time)) {
    throw new Error("Bu saat az önce doldu. Lütfen başka bir saat seçin.");
  }
  const booking: Booking = {
    ...input,
    id: `MF-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "beklemede",
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved, booking]));
  return booking;
}
