import type { ServiceId } from "@/lib/services";
import type { DetailsValues } from "@/lib/validation";

export type Draft = {
  serviceId: ServiceId | null;
  date: string | null; // yyyy-MM-dd
  time: string | null;
  details: DetailsValues | null;
};

export const emptyDraft: Draft = { serviceId: null, date: null, time: null, details: null };

export const STEPS = ["Hizmet", "Tarih ve saat", "Bilgileriniz", "Onay"] as const;
