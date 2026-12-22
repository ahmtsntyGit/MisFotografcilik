import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Portfolio } from "@/components/sections/Portfolio";
import { FeaturedScroll } from "@/components/sections/FeaturedScroll";
import { About } from "@/components/sections/About";
import { Services } from "@/components/sections/Services";
import { Booking } from "@/components/booking/Booking";
import { Testimonials } from "@/components/sections/Testimonials";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="icerik">
        <Hero />
        <Portfolio />
        <FeaturedScroll />
        <About />
        <Services />
        <Booking />
        <Testimonials />
      </main>
      <Footer />
    </>
  );
}
