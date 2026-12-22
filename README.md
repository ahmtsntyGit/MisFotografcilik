# Miss Fotoğrafçılık: Web Sitesi

Portfolyo ve online randevu sistemi içeren, animasyonlu tek sayfalık fotoğrafçı sitesi.

**Teknoloji:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Lenis · Framer Motion · react-hook-form + zod · date-fns (tr)

---

## Çalıştırma

Gerekenler: Node.js 20.9 veya üstü.

```bash
npm install        # ilk seferde
npm run dev        # geliştirme: http://localhost:3000
npm run build      # canlıya almadan önce derleme
npm run start      # derlenmiş sürümü çalıştırma
```

Açılış animasyonu (sayaç + perde) tarayıcı oturumu başına bir kez oynar. Tekrar görmek için sekmeyi kapatıp yeniden açın.

---

## Neyi nereden değiştiririm?

| Ne | Dosya |
|---|---|
| İşletme adı, telefon, e-posta, adres, çalışma saatleri, sosyal medya linkleri, menü | `lib/site.ts` |
| Paketler, fiyatlar, paket içerikleri, "En popüler" etiketi | `lib/services.ts` |
| Portfolyo, hero, hakkımda, öne çıkanlar ve Instagram şeridi fotoğrafları | `lib/photos.ts` |
| Müşteri yorumları | `lib/testimonials.ts` |
| Çalışma saatleri (slotlar), kapalı günler, tatiller | `lib/availability.ts` |
| Renkler, yazı tipleri, bölüm boşlukları | `app/globals.css` (en üstteki `@theme` bloğu) |
| Hakkımda metni ve istatistikler (500+, 8 yıl …) | `components/sections/About.tsx` (dosyanın başı) |
| Hero başlığı ve alt metni | `components/sections/Hero.tsx` |
| Arama motoru başlığı/açıklaması | `lib/site.ts` → `description`, ayrıca `app/layout.tsx` → `metadata` |

### Kendi fotoğraflarınızı koymak

1. Fotoğrafları `public/photos/` klasörüne kopyalayın (ör. `public/photos/dugun-01.jpg`). Uzun kenarı 3000–4000 px olan JPG'ler idealdir.
2. `lib/photos.ts` içinde ilgili satırın `src` değerini `"/photos/dugun-01.jpg"` yapın.
3. `width` ve `height` değerlerini fotoğrafın gerçek ölçüsüyle güncelleyin. Galeri düzeni bu orana göre kurulur; dikey fotoğrafta height büyük olmalı.
4. `alt` metnine fotoğrafta ne olduğunu bir cümleyle yazın (görme engelliler ve Google için).

Şu an kullanılan görseller Unsplash'tan örnek fotoğraflardır ve Unsplash CDN'i üzerinden ekran boyutuna göre (4K ekranda 3840 px'e kadar) sunulur. Hepsini kendi fotoğraflarınızla değiştirdiğinizde `next.config.ts` içindeki `loader` ve `loaderFile` satırlarını silerseniz Next.js görselleri kendisi optimize eder.

### Renk ve yazı tipi

`app/globals.css` dosyasının başındaki `@theme` bloğu tüm sitenin paletidir:

```css
--color-ink: #0e0e0e;   /* zemin */
--color-bone: #f2eee8;  /* metin */
--color-gold: #c9a86a;  /* vurgu */
```

Bir değeri değiştirdiğinizde sitedeki her yer birlikte değişir. Yazı tipleri `app/layout.tsx` içinde Google Fonts'tan yüklenir (Cormorant Garamond + Inter).

---

## Randevu sistemi nasıl çalışıyor?

Akış: **Hizmet → Tarih ve saat → Bilgiler → Onay → Başarı ekranı**

- Paketler bölümündeki "Bu paketi seç" butonu, o hizmet seçili şekilde doğrudan takvim adımını açar.
- Takvim Pazartesi ile başlar. Geçmiş günler, kapalı günler (varsayılan: Pazartesi) ve dolu günler seçilemez.
- Düğün paketi tam gün sürdüğü için yalnızca tamamen boş günlerde açıktır.
- Form, Türkçe hata mesajlarıyla doğrulanır. Telefon yazılırken `0 (5xx) xxx xx xx` biçimine çevrilir.
- **Şu an randevular sadece ziyaretçinin kendi tarayıcısına (localStorage) kaydedilir. Size bir bildirim GİTMEZ.** Canlıya almadan önce aşağıdaki backend adımını yapmanız gerekir.

### Gerçek backend'e bağlamak

Arayüz verilere yalnızca `lib/bookingService.ts` içindeki iki fonksiyon üzerinden ulaşır. Backend'e geçmek için yalnızca bu iki fonksiyonun içini değiştirirsiniz; arayüz dosyalarına dokunmanız gerekmez.

```ts
// lib/bookingService.ts
export async function getMonthAvailability(month: Date, serviceId: ServiceId) {
  const res = await fetch(`/api/availability?month=${format(month, "yyyy-MM")}&service=${serviceId}`);
  if (!res.ok) throw new Error("Müsaitlik alınamadı");
  return (await res.json()) as DayAvailability[];   // [{ date: "2027-01-14", slots: ["10:00","14:00"] }, …]
}

export async function createBooking(input: BookingInput) {
  const res = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (res.status === 409) throw new Error("Bu saat az önce doldu. Lütfen başka bir saat seçin.");
  if (!res.ok) throw new Error("Randevu kaydedilemedi. Lütfen tekrar deneyin.");
  return (await res.json()) as Booking;
}
```

`createBooking` içinde fırlatılan hata mesajı, onay ekranında kullanıcıya olduğu gibi gösterilir.

API tarafı için seçenekler (kolaydan zora):

1. **Google Takvim + e-posta:** `app/api/bookings/route.ts` dosyasında randevuyu Google Calendar API ile takviminize ekleyin, Resend gibi bir servisle size ve müşteriye e-posta gönderin.
2. **Supabase / Firebase:** `bookings` tablosu tutun. Müsaitliği bu tablodaki dolu saatlerden hesaplayın (`lib/availability.ts` içindeki mantık sunucuya taşınır).
3. **Hazır randevu servisi (Cal.com, Calendly):** Bu servislerin API'sinden müsaitliği çekip aynı iki fonksiyona bağlayın.

Hangisini seçerseniz seçin, aynı saate iki kişinin randevu almasını sunucu tarafında engelleyin (çakışmada 409 dönün).

---

## Klasör yapısı

```
app/
  layout.tsx          fontlar, SEO, Open Graph, sağlayıcılar
  page.tsx            bölümlerin sırası
  globals.css         tasarım sistemi (@theme), film greni, temel stiller
components/
  sections/           Navbar, Hero, Portfolio, FeaturedScroll, About, Services, Testimonials, Footer
  booking/            Booking (akış), StepService, StepDate, Calendar, StepDetails, StepSummary, BookingSuccess
  ui/                 Preloader, Cursor, MagneticButton, Lightbox, TiltCard, SplitWords, SectionHeader
  providers/          Lenis yumuşak kaydırma + ortak durum (açılış, seçilen paket)
lib/                  veriler ve servisler (site, photos, services, availability, bookingService, validation)
hooks/                medya sorguları (hareket azaltma, dokunmatik algılama)
```

Bölümlerin sırasını değiştirmek veya bir bölümü kaldırmak için `app/page.tsx` dosyasını düzenleyin.

---

## Erişilebilirlik ve performans

- Hareketi azaltmayı tercih eden kullanıcılarda açılış animasyonu, yumuşak kaydırma, paralaks ve yatay sabitlenen bölüm kapanır; içerik doğrudan görünür.
- Özel imleç yalnızca fare kullanan cihazlarda açılır; dokunmatikte sistem davranışı korunur.
- Tüm akış klavyeyle kullanılabilir: takvimde ok tuşları gün ve hafta gezer, galeride ← → ve Esc çalışır.
- Animasyonlar yalnızca `transform` ve `opacity` kullanır; GSAP animasyonları bileşen kaldırılınca temizlenir.

Lighthouse ölçümü (yerel production derlemesi):

| | Performans | Erişilebilirlik | En iyi uygulamalar | SEO |
|---|---|---|---|---|
| Mobil | 99 | 100 | 100 | 100 |
| Masaüstü | 96 | 100 | 100 | 100 |

---

## Canlıya alma

En kolayı Vercel'dir: projeyi GitHub'a yükleyin, vercel.com'da "Import Project" deyin, ayar gerekmez. Kendi alan adınızı bağladıktan sonra `lib/site.ts` içindeki `url` değerini güncelleyin; Open Graph paylaşım önizlemeleri bu adresi kullanır.

Canlıya almadan önce:
- [ ] Randevuları gerçek bir backend'e bağlayın (yukarıya bakın)
- [ ] Örnek fotoğrafları kendi fotoğraflarınızla değiştirin
- [ ] `lib/site.ts` içindeki telefon, e-posta, adres ve sosyal medya linklerini gerçekleriyle değiştirin
- [ ] Yorumları gerçek müşteri yorumlarıyla değiştirin
- [ ] Footer'daki "Fotoğraflar: Unsplash" satırını kaldırın (`components/sections/Footer.tsx`)
