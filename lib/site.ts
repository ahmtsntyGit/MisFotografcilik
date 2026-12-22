/** İşletme bilgileri: isim, iletişim ve sosyal medya buradan değişir. */
export const site = {
  name: "Miss Fotoğrafçılık",
  shortName: "Miss",
  tagline: "Anları sanata dönüştürüyorum",
  description:
    "Sorgun, Yozgat'ta düğün, portre, ürün ve etkinlik fotoğrafçılığı. Online randevu ile çekim tarihinizi hemen ayırın.",
  url: "https://missfotografcilik.com",
  city: "Yozgat",
  district: "Sorgun",
  email: "merhaba@missfotografcilik.com",
  phone: "+90 545 711 65 98",
  phoneHref: "tel:+905457116598",
  address: "Bahçelievler Mahallesi, Sorgun / Yozgat",
  hours: "Pazartesi – Cumartesi, 10:00 – 19:00",
  socials: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "Behance", href: "https://behance.net/" },
    { label: "YouTube", href: "https://youtube.com/" },
    { label: "Pinterest", href: "https://pinterest.com/" },
  ],
  nav: [
    { label: "Portfolyo", href: "#portfolyo" },
    { label: "Hakkımda", href: "#hakkimda" },
    { label: "Paketler", href: "#paketler" },
    { label: "Yorumlar", href: "#yorumlar" },
  ],
} as const;
