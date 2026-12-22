"use client";

type LoaderArgs = { src: string; width: number; quality?: number };

const UNSPLASH = "https://images.unsplash.com/";

/**
 * Yazılımsal çizimde (bkz. lib/perf.ts) AVIF yerine WebP istenir. AVIF'i çözmek işlemcide çok
 * pahalı: GPU'suz, 2 çekirdekli ölçümde kaydırma sırasında kare başına 20–45ms görsel çözme
 * çıkıyordu, WebP ile ~1ms. WebP ~%60 daha büyük olduğu için yalnızca bu durumda kullanılır.
 */
let preferWebp = false;

/**
 * Unsplash (imgix) görsellerini CDN tarafında boyutlandırır: ekran 4K ise 3840px,
 * telefonsa ~828px iner. auto=format tarayıcıya göre AVIF/WebP seçer.
 * Kendi fotoğraflarınızı /public altına koyarsanız onlar olduğu gibi döner.
 */
export default function imageLoader({ src, width, quality }: LoaderArgs) {
  if (src.startsWith(UNSPLASH)) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 80));
    if (preferWebp) url.searchParams.set("fm", "webp");
    else url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "max");
    return url.toString();
  }
  return src;
}

/**
 * Bundan sonra üretilen görsel adresleri WebP olur. Sunucudan AVIF adresiyle gelmiş lazy görseller
 * de çevrilir. Ekranın altında olup önceden inmiş olanlar da dahil: tarayıcı görseli ilk çizimde
 * çözer, yani henüz görünmemiş bir AVIF'i WebP ile değiştirmek o pahalı çözmeyi tamamen önler.
 * Görünürdekilere (hero vb.) dokunulmaz; zaten çözülmüşlerdir.
 * Hidrasyondan sonra çağrılmalı (sunucu HTML'i ile ilk istemci çizimi aynı kalsın).
 */
export function switchImagesToWebp() {
  if (preferWebp) return;
  preferWebp = true;
  const fix = (s: string) => s.replaceAll("auto=format", "fm=webp");
  document.querySelectorAll<HTMLImageElement>(`img[loading="lazy"][src^="${UNSPLASH}"]`).forEach((img) => {
    if (img.complete && img.getBoundingClientRect().top < window.innerHeight) return;
    if (img.srcset) img.srcset = fix(img.srcset);
    img.src = fix(img.src);
  });
}
