"use client";

import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { formatPrice, getService } from "@/lib/services";
import type { Draft } from "./types";

type Props = { draft: Draft; onEdit: (step: number) => void };

export function StepSummary({ draft, onEdit }: Props) {
  const s = getService(draft.serviceId!);
  const d = draft.details!;
  const rows: { label: string; value: string; step: number }[] = [
    { label: "Çekim", value: `${s.name}, ${s.duration}`, step: 0 },
    { label: "Tarih", value: format(parseISO(draft.date!), "d MMMM yyyy, EEEE", { locale: tr }), step: 1 },
    { label: "Saat", value: draft.time!, step: 1 },
    { label: "Ad soyad", value: d.name, step: 2 },
    { label: "Telefon", value: d.phone, step: 2 },
    { label: "E-posta", value: d.email, step: 2 },
    ...(d.note ? [{ label: "Not", value: d.note, step: 2 }] : []),
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <dl className="divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[7rem_1fr_auto] items-baseline gap-4 py-4 md:grid-cols-[9rem_1fr_auto]">
            <dt className="text-sm text-smoke">{r.label}</dt>
            <dd className="break-words text-bone">{r.value}</dd>
            <dd>
              <button
                onClick={() => onEdit(r.step)}
                className="link-underline min-h-11 text-sm text-gold"
                aria-label={`${r.label} bilgisini düzenle`}
              >
                Düzenle
              </button>
            </dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col justify-between rounded-[8px] border border-line bg-raised/50 p-7">
        <div>
          <p className="text-sm text-smoke">Toplam</p>
          <p className="mt-1 font-display text-5xl font-light tabular-nums text-bone">{formatPrice(s.price)}</p>
        </div>
        <p className="mt-8 text-sm leading-relaxed text-smoke">
          Ödeme çekim günü alınır. Onayladıktan sonra 24 saat içinde sizi arayıp detayları konuşuruz; ücretsiz iptal çekimden 7
          gün öncesine kadar geçerlidir.
        </p>
      </div>
    </div>
  );
}
