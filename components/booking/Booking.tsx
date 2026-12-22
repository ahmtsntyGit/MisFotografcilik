"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createBooking, type Booking as BookingT } from "@/lib/bookingService";
import { useApp } from "@/components/providers/AppProviders";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ScrollTrigger } from "@/lib/gsap";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/cn";
import { STEPS, emptyDraft, type Draft } from "./types";
import { StepService } from "./StepService";
import { StepDate } from "./StepDate";
import { StepDetails, type DetailsHandle } from "./StepDetails";
import { StepSummary } from "./StepSummary";
import { BookingSuccess } from "./BookingSuccess";

const ease = [0.16, 1, 0.3, 1] as const;
const variants = {
  enter: (dir: number) => ({ x: dir * 48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -48, opacity: 0 }),
};

const STEP_TITLES = ["Hangi çekimi planlıyoruz?", "Gün ve saat seçin", "Size nasıl ulaşalım?", "Son kontrol"];

/** Paneldeki içerik değiştikçe yüksekliği yumuşakça uyarlar. */
function useAutoHeight() {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | "auto">("auto");
  useLayoutEffect(() => {
    if (!ref.current) return;
    // borderBoxSize: iç boşluk (padding) dahil yükseklik
    const ro = new ResizeObserver(([e]) => setH(e.borderBoxSize?.[0]?.blockSize ?? (e.target as HTMLElement).offsetHeight));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return { ref, h };
}

export function Booking() {
  const { preselected } = useApp();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<BookingT | null>(null);
  const details = useRef<DetailsHandle>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const userNavigated = useRef(false);
  const { ref: measure, h } = useAutoHeight();

  // Paketler bölümünden "Bu paketi seç" geldiğinde doğrudan takvime geç
  useEffect(() => {
    if (!preselected) return;
    setDraft((d) => ({ ...d, serviceId: preselected.id, date: null, time: null }));
    setDone(null);
    setDir(1);
    setStep(1);
  }, [preselected]);

  // Adım değişince: başlığa odaklan (ekran okuyucu), panel ekran dışındaysa yukarı kaydır
  useEffect(() => {
    if (!userNavigated.current) return;
    title.current?.focus({ preventScroll: true });
    const top = document.getElementById("randevu-panel")?.getBoundingClientRect().top ?? 0;
    if (top < 0) scrollToId("randevu-panel", -100);
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => clearTimeout(t);
  }, [step, done]);

  const go = (next: number) => {
    userNavigated.current = true;
    setError(null);
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const canContinue = (step === 0 && !!draft.serviceId) || (step === 1 && !!draft.date && !!draft.time) || step === 2;

  const onNext = () => {
    if (step === 2) return details.current?.submit();
    if (canContinue) go(step + 1);
  };

  const confirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const b = await createBooking({
        serviceId: draft.serviceId!,
        date: draft.date!,
        time: draft.time!,
        ...draft.details!,
      });
      userNavigated.current = true;
      setDone(b);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Randevu kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setDraft(emptyDraft);
    setDone(null);
    go(0);
  };

  const hint =
    step === 0 && !draft.serviceId
      ? "Devam etmek için bir çekim seçin."
      : step === 1 && (!draft.date || !draft.time)
        ? draft.date
          ? "Bir saat seçin."
          : "Takvimden bir gün seçin."
        : null;

  return (
    <section id="randevu" aria-labelledby="randevu-baslik" className="py-[var(--spacing-section)]">
      <div className="container-x">
        <SectionHeader
          id="randevu-baslik"
          kicker="Online randevu"
          title="Çekim gününüzü ayırın"
          intro="Dört kısa adım. Onayladığınızda tarih sizin adınıza ayrılır, 24 saat içinde arayıp detayları konuşuruz."
        />

        <div id="randevu-panel" className="relative mt-14 overflow-hidden rounded-[12px] border border-line bg-surface">
          {/* İlerleme */}
          {!done && (
            <div className="border-b border-line px-6 pt-6 md:px-10 md:pt-8">
              <ol className="no-scrollbar relative flex gap-6 overflow-x-auto pb-5" aria-label="Randevu adımları">
                {STEPS.map((label, i) => {
                  const state = i < step ? "done" : i === step ? "current" : "todo";
                  return (
                    <li key={label} className="shrink-0" aria-current={state === "current" ? "step" : undefined}>
                      <button
                        disabled={i > step}
                        onClick={() => go(i)}
                        className={cn(
                          "flex min-h-11 items-center gap-2.5 text-sm transition-colors",
                          state === "current" && "text-bone",
                          state === "done" && "text-bone/70 hover:text-bone",
                          state === "todo" && "text-dim",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-6 place-items-center rounded-full border text-[11px] tabular-nums transition-colors duration-300",
                            state === "done" && "border-gold bg-gold text-ink",
                            state === "current" && "border-gold text-gold",
                            state === "todo" && "border-dim/50",
                          )}
                        >
                          {state === "done" ? (
                            <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
                              <path d="M2.5 6.5l2.2 2.2 4.8-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                            </svg>
                          ) : (
                            i + 1
                          )}
                        </span>
                        {label}
                        <span className="sr-only">{state === "done" ? "(tamamlandı)" : ""}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="relative -mx-6 h-px bg-line md:-mx-10" aria-hidden>
                <motion.div
                  className="absolute inset-y-0 left-0 w-full origin-left bg-gold"
                  initial={false}
                  animate={{ scaleX: (step + 1) / STEPS.length }}
                  transition={{ type: "spring", bounce: 0, duration: 0.8 }}
                />
              </div>
            </div>
          )}

          <motion.div animate={{ height: h }} transition={{ type: "spring", bounce: 0, duration: 0.55 }} className="relative overflow-hidden">
            <div ref={measure} className="px-6 py-8 md:px-10 md:py-10">
              <AnimatePresence mode="popLayout" custom={dir} initial={false}>
                <motion.div
                  key={done ? "done" : step}
                  custom={dir}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.55, ease }}
                >
                  {done ? (
                    <BookingSuccess booking={done} onReset={reset} />
                  ) : (
                    <>
                      <h3 ref={title} tabIndex={-1} className="mb-8 font-display text-3xl text-bone focus:outline-none md:text-4xl">
                        {STEP_TITLES[step]}
                      </h3>
                      {step === 0 && (
                        <StepService
                          value={draft.serviceId}
                          onChange={(id) => setDraft((d) => ({ ...d, serviceId: id, date: null, time: null }))}
                        />
                      )}
                      {step === 1 && draft.serviceId && (
                        <StepDate
                          key={draft.serviceId}
                          serviceId={draft.serviceId}
                          date={draft.date}
                          time={draft.time}
                          onDate={(date) => setDraft((d) => ({ ...d, date, time: null }))}
                          onTime={(time) => setDraft((d) => ({ ...d, time }))}
                        />
                      )}
                      {step === 2 && (
                        <StepDetails
                          ref={details}
                          defaultValues={draft.details}
                          onValid={(v) => {
                            setDraft((d) => ({ ...d, details: v }));
                            go(3);
                          }}
                        />
                      )}
                      {step === 3 && <StepSummary draft={draft} onEdit={go} />}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {!done && (
            <div className="flex flex-col-reverse gap-4 border-t border-line px-6 py-5 sm:flex-row sm:items-center sm:justify-between md:px-10">
              <button
                onClick={() => go(step - 1)}
                disabled={step === 0 || submitting}
                className="min-h-12 rounded-full px-5 text-[0.95rem] text-bone/80 transition-[color,opacity] hover:text-bone disabled:invisible"
              >
                Geri
              </button>

              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <p className="text-sm text-smoke sm:text-right" aria-live="polite">
                  {error ? <span className="text-danger">{error}</span> : hint}
                </p>
                {step < 3 ? (
                  <button
                    onClick={onNext}
                    aria-disabled={!canContinue}
                    className={cn(
                      "min-h-12 rounded-full px-8 text-[0.95rem] font-medium transition-[background-color,opacity,transform] duration-200 active:scale-[0.98]",
                      canContinue ? "bg-gold text-ink hover:bg-gold-soft" : "bg-bone/10 text-dim",
                    )}
                  >
                    Devam
                  </button>
                ) : (
                  <button
                    onClick={confirm}
                    disabled={submitting}
                    aria-busy={submitting}
                    className="relative inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-gold px-8 text-[0.95rem] font-medium text-ink transition-[background-color,transform] duration-200 hover:bg-gold-soft active:scale-[0.98] disabled:opacity-80"
                  >
                    {submitting && (
                      <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-ink/25 border-t-ink" />
                    )}
                    {submitting ? "Randevu onaylanıyor…" : "Randevuyu onayla"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
