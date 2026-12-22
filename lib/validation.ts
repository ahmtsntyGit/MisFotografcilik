import { z } from "zod";

/** "0 (532) 123 45 67" biçimine çevirir; yazarken maske olarak kullanılır. */
export function formatTrPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("90")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  d = d.slice(0, 10);
  const p = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)];
  let out = "0";
  if (p[0]) out += ` (${p[0]}${p[0].length === 3 ? ")" : ""}`;
  if (p[1]) out += ` ${p[1]}`;
  if (p[2]) out += ` ${p[2]}`;
  if (p[3]) out += ` ${p[3]}`;
  return d.length === 0 ? "" : out;
}

const phoneDigits = (v: string) => v.replace(/\D/g, "").replace(/^0/, "");

export const detailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Adınızı ve soyadınızı yazın.")
    .refine((v) => v.split(/\s+/).length >= 2, "Soyadınızı da ekleyin."),
  phone: z
    .string()
    .min(1, "Telefon numaranızı yazın.")
    .refine((v) => /^5\d{9}$/.test(phoneDigits(v)), "Numara 05 ile başlamalı ve 11 haneli olmalı."),
  email: z.string().trim().min(1, "E-posta adresinizi yazın.").email("E-posta adresi geçerli görünmüyor."),
  note: z.string().max(500, "Not en fazla 500 karakter olabilir.").optional(),
});

export type DetailsValues = z.infer<typeof detailsSchema>;
