/** Paketler ve fiyatlar. Fiyat TL cinsinden, tam sayı. */
export type ServiceId = "portre" | "dugun" | "urun";

export type Service = {
  id: ServiceId;
  name: string;
  summary: string;
  duration: string;
  deliverables: string[];
  price: number;
  /** Randevu takviminde kaç saatlik slot kapladığı */
  slotHours: number;
  featured?: boolean;
};

export const services: Service[] = [
  {
    id: "portre",
    name: "Portre Çekimi",
    summary: "Stüdyoda ya da şehirde, ışığı size göre kurduğumuz bir seans.",
    duration: "2 saat",
    deliverables: ["30 rötuşlu kare", "2 kıyafet değişimi", "7 gün içinde teslim"],
    price: 4500,
    slotHours: 2,
  },
  {
    id: "dugun",
    name: "Düğün Paketi",
    summary: "Hazırlıktan son dansa kadar günün tamamı, tek bir hikâye olarak.",
    duration: "Tam gün",
    deliverables: ["200+ rötuşlu kare", "Dış çekim", "El yapımı albüm", "3 dk film özeti"],
    price: 12000,
    slotHours: 8,
    featured: true,
  },
  {
    id: "urun",
    name: "Ürün Çekimi",
    summary: "E-ticaret ve kampanya için tutarlı ışıkta, markanıza uygun kareler.",
    duration: "4 saat",
    deliverables: ["50 kare, beyaz fon ve konsept", "Web ve baskı formatı", "Ticari kullanım hakkı"],
    price: 6000,
    slotHours: 4,
  },
];

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);

export const getService = (id: ServiceId) => services.find((s) => s.id === id)!;
