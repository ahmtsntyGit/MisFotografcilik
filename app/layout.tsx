import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { Preloader } from "@/components/ui/Preloader";
import { Cursor } from "@/components/ui/Cursor";
import { heroPhoto } from "@/lib/photos";
import { site } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const ogImage = `${heroPhoto.src}?w=1200&h=630&fit=crop&q=80&auto=format`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Düğün, Portre ve Ürün Fotoğrafçısı, Sorgun / Yozgat`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: ["düğün fotoğrafçısı", "portre fotoğrafçısı", "ürün çekimi", "Sorgun fotoğrafçı", "Yozgat fotoğrafçı", "fotoğraf stüdyosu", "online randevu"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: site.url,
    siteName: site.name,
    title: `${site.name}: ${site.tagline}`,
    description: site.description,
    images: [{ url: ogImage, width: 1200, height: 630, alt: heroPhoto.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}: ${site.tagline}`,
    description: site.description,
    images: [ogImage],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0e0e0e",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  description: site.description,
  url: site.url,
  email: site.email,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Bahçelievler Mahallesi",
    addressLocality: site.district,
    addressRegion: site.city,
    addressCountry: "TR",
  },
  priceRange: "₺₺₺",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${cormorant.variable} ${inter.variable}`}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a
          href="#icerik"
          className="sr-only z-[100] rounded-full bg-gold px-5 py-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          İçeriğe geç
        </a>
        <AppProviders>
          <Preloader />
          <Cursor />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
