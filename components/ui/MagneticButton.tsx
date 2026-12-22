"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = ComponentPropsWithoutRef<"button"> & {
  variant?: "solid" | "outline";
  strength?: number;
};

/**
 * İmlece doğru hafifçe çekilen buton. Basıldığı an (pointer-down) küçülür;
 * bırakınca yayla yerine döner. Dokunmatik cihazda çekim etkisi devre dışı.
 */
export function MagneticButton({ variant = "solid", strength = 0.35, className, children, ...rest }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    gsap.to(ref.current, { x: x * strength, y: y * strength, duration: 0.6, ease: "power3.out" });
    gsap.to(label.current, { x: x * strength * 0.4, y: y * strength * 0.4, duration: 0.6, ease: "power3.out" });
  };
  const reset = () => {
    gsap.to([ref.current, label.current], { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.45)" });
  };

  return (
    <button
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={cn(
        "group relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-full px-8 text-[0.95rem] font-medium tracking-[0.01em] transition-[transform,background-color,color] duration-150 active:scale-[0.97]",
        variant === "solid" && "bg-gold text-ink hover:bg-gold-soft",
        variant === "outline" && "border border-bone/25 text-bone hover:border-gold hover:text-gold",
        className,
      )}
      {...rest}
    >
      <span ref={label} className="relative inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}
