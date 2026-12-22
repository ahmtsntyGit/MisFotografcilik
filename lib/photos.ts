/**
 * Tüm fotoğraflar burada. Kendi fotoğraflarınızı kullanmak için:
 *   1) Dosyayı /public/photos/ altına koyun (ör. /public/photos/dugun-01.jpg)
 *   2) Aşağıda ilgili satırın src'sini "/photos/dugun-01.jpg" yapın, width/height'ı güncelleyin.
 */
export type Category = "dugun" | "portre" | "urun" | "etkinlik";

export type Photo = {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: Category;
  width: number;
  height: number;
};

export const categories: { id: Category | "tumu"; label: string }[] = [
  { id: "tumu", label: "Tümü" },
  { id: "dugun", label: "Düğün" },
  { id: "portre", label: "Portre" },
  { id: "urun", label: "Ürün" },
  { id: "etkinlik", label: "Etkinlik" },
];

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const heroPhoto = {
  src: u("1524504388940-b1c1722653e1"),
  alt: "Karanlık stüdyoda, omzunun üzerinden kameraya bakan kadın portresi",
};

export const aboutPhoto = {
  src: u("1554048612-b6a482bc67e5"),
  alt: "Arkadan gelen gün ışığında fotoğraf makinesini tutan el",
};

export const portfolio: Photo[] = [
  { id: "p1", src: u("1460978812857-470ed1c77af0"), alt: "Rüzgârda duvağı uçuşan gelin ve damadın siyah beyaz öpüşme anı", title: "Rüzgârın içinde", category: "dugun", width: 1600, height: 1067 },
  { id: "p2", src: u("1506794778202-cad84cf45f1d"), alt: "Siyah fon önünde örgü kazaklı genç adam portresi", title: "Kerem, stüdyo", category: "portre", width: 1200, height: 1500 },
  { id: "p3", src: u("1617897903246-719242758050"), alt: "Beyaz kumaş üzerinde altın renkli bakım yağı şişesi", title: "Altın yağ", category: "urun", width: 1200, height: 1600 },
  { id: "p4", src: u("1470229722913-7c0e2dbbafd3"), alt: "Sahne ışıkları altında kollarını kaldıran konser kalabalığı", title: "Sahne önü", category: "etkinlik", width: 1600, height: 1067 },
  { id: "p5", src: u("1537633552985-df8429e8048b"), alt: "Sahilde uzun duvaklı gelin ve damat", title: "Kıyıda", category: "dugun", width: 1200, height: 1600 },
  { id: "p6", src: u("1534528741775-53994a69daeb"), alt: "Mavi ışıkta siyah kazaklı kadın portresi", title: "Mavi saat", category: "portre", width: 1200, height: 1500 },
  { id: "p7", src: u("1520854221256-17451cc331bf"), alt: "Gölgeleri çimene düşen, el ele tutuşan çift", title: "Gölgeler", category: "dugun", width: 1600, height: 1067 },
  { id: "p8", src: u("1608571423902-eed4a5ad8108"), alt: "Yaprak gölgesi düşen damlalıklı serum şişesi", title: "Serum, gün ışığı", category: "urun", width: 1200, height: 1600 },
  { id: "p9", src: u("1533174072545-7a4b6ad7a6c3"), alt: "Konfetiler arasında karanlık bir konser salonu", title: "Konfeti", category: "etkinlik", width: 1600, height: 1067 },
  { id: "p10", src: u("1552058544-f2b08422138a"), alt: "Sakallı adamın siyah beyaz portresi", title: "Usta", category: "portre", width: 1200, height: 1500 },
  { id: "p11", src: u("1523275335684-37898b6baf30"), alt: "Beyaz zemin üzerinde beyaz akıllı saat", title: "Saat, beyaz üzerine beyaz", category: "urun", width: 1600, height: 1067 },
  { id: "p12", src: u("1606216794074-735e91aa2c92"), alt: "Palmiyeler arasında yürüyen gelin ve damat", title: "Bahçe yolu", category: "dugun", width: 1200, height: 1600 },
  { id: "p13", src: u("1511795409834-ef04bbd61622"), alt: "Çiçeklerle süslenmiş uzun bir davet masası", title: "Davet masası", category: "etkinlik", width: 1600, height: 1067 },
  { id: "p14", src: u("1531746020798-e6953c6e8e04"), alt: "Pembe fon önünde topuzlu genç kadın portresi", title: "Pudra", category: "portre", width: 1200, height: 1500 },
  { id: "p15", src: u("1611930022073-b7a4ba5fcccd"), alt: "Üst üste dengelenmiş cam bakım ürünü şişeleri", title: "Denge", category: "urun", width: 1200, height: 1600 },
  { id: "p16", src: u("1583939003579-730e3918a45a"), alt: "Davetliler arasında kutlama yapan gelin ve damat", title: "Çıkış", category: "dugun", width: 1200, height: 1600 },
];

/** Yatay kayan bölümdeki öne çıkan işler */
export const featured = [
  { src: u("1519741497674-611481863552"), alt: "Gün batımında çiçek buketini tutan gelin", title: "Altın saat", meta: "Düğün, Sapanca" },
  { src: u("1544005313-94ddf0286df2"), alt: "Gün batımı ışığında çizgili gömlekli kadın portresi", title: "Son ışık", meta: "Portre, Moda" },
  { src: u("1514525253161-7a46d19cd819"), alt: "Renkli lazer ışıkları altında festival kalabalığı", title: "Gece yarısı", meta: "Etkinlik, Harbiye" },
  { src: u("1612817288484-6f916006741a"), alt: "Taşlar ve yapraklar arasında bakım ürünleri", title: "Taş ve yaprak", meta: "Ürün, stüdyo" },
  { src: u("1529634806980-85c3dd6d34ac"), alt: "Çiçekler önünde alyanslı eller", title: "Yüzükler", meta: "Düğün, Bebek" },
  { src: u("1438761681033-6461ffad8d80"), alt: "Göl kenarında kızıl saçlı kadın portresi", title: "Göl kıyısı", meta: "Portre, Abant" },
];

/** Footer'daki Instagram şeridi */
export const instaStrip = [
  u("1511285560929-80b456fea0bc"),
  u("1494790108377-be9c29b29330"),
  u("1525258946800-98cfd641d0de"),
  u("1459749411175-04bf5292ceea"),
  u("1500648767791-00dcc994a43e"),
  u("1465495976277-4387d4b0b4c6"),
  u("1492684223066-81342ee5ff30"),
  u("1517841905240-472988babdf9"),
];
