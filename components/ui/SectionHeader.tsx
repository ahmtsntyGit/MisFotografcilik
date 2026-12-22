"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { SplitWords } from "./SplitWords";
import { cn } from "@/lib/cn";

type Props = {
  kicker: string;
  title: string;
  intro?: string;
  id?: string;
  align?: "left" | "center";
  className?: string;
};

/** Bölüm başlığı: kelimeler maskenin altından sırayla yükselir (bir kez). */
export function SectionHeader({ kicker, title, intro, id, align = "left", className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-word]", {
          yPercent: 110,
          duration: 1.2,
          stagger: 0.06,
          scrollTrigger: { trigger: ref.current, start: "top 82%", once: true },
        });
        gsap.from("[data-fade]", {
          opacity: 0,
          y: 16,
          duration: 1,
          delay: 0.3,
          scrollTrigger: { trigger: ref.current, start: "top 82%", once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <p data-fade className="kicker mb-5">
        {kicker}
      </p>
      <h2 id={id} className="display-lg text-bone">
        <SplitWords text={title} />
      </h2>
      {intro && (
        <p data-fade className={cn("mt-6 max-w-xl text-lg leading-relaxed text-smoke", align === "center" && "mx-auto")}>
          {intro}
        </p>
      )}
    </div>
  );
}
