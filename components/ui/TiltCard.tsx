"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/cn";
import { isSoftwareRendering } from "@/lib/perf";

/**
 * Fareyle 3D eğilen kart. İmlecin konumunu izleyen hafif bir ışık yansıması taşır.
 * Yay ayarı sıçramasız (bounce 0); dokunmatikte ve hareket azaltmada düz kalır.
 */
export function TiltCard({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const cfg = { stiffness: 180, damping: 26, mass: 0.6 };
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), cfg);
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), cfg);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(600px circle at ${gx} ${gy}, rgb(242 238 232 / 0.07), transparent 45%)`;

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Yazılımsal çizimde (donanım hızlandırma kapalı) 3D eğim kaydırmayı takıltıyor
    if (isSoftwareRendering()) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div style={{ perspective: 1200 }} className="h-full">
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        // preserve-3d yok: içerik düz, 3D bağlam gerekmez. Açıkken kart sürekli ayrı bir
        // 3D katmanda duruyor ve GPU'suz çizimde paketler bölümünü takıltıyordu.
        style={{ rotateX: rx, rotateY: ry }}
        className={cn("relative h-full", className)}
      >
        <motion.div aria-hidden style={{ background: glare }} className="pointer-events-none absolute inset-0 rounded-[inherit]" />
        {children}
      </motion.div>
    </div>
  );
}
