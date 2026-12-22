"use client";

import { forwardRef, useImperativeHandle } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { detailsSchema, formatTrPhone, type DetailsValues } from "@/lib/validation";
import { cn } from "@/lib/cn";

export type DetailsHandle = { submit: () => void };

type Props = { defaultValues: DetailsValues | null; onValid: (v: DetailsValues) => void };

const inputCls =
  "w-full min-h-12 rounded-[6px] border bg-raised/60 px-4 text-base text-bone placeholder:text-dim transition-colors duration-200 focus:outline-none focus:border-gold";

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-bone/85">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-hata`} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-ipucu`} className="mt-2 text-sm text-dim">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Bilgi formu. Üstteki "Devam" butonu ref.submit() ile bu formu doğrular. */
export const StepDetails = forwardRef<DetailsHandle, Props>(function StepDetails({ defaultValues, onValid }, ref) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<DetailsValues>({
    resolver: zodResolver(detailsSchema),
    mode: "onTouched",
    defaultValues: defaultValues ?? { name: "", phone: "", email: "", note: "" },
  });

  const submit = handleSubmit(onValid, (errs) => {
    // İlk hatalı alana odaklan
    const first = (["name", "phone", "email", "note"] as const).find((k) => errs[k]);
    if (first) document.getElementById(`f-${first}`)?.focus();
  });
  useImperativeHandle(ref, () => ({ submit: () => void submit() }));

  const describe = (k: keyof DetailsValues, hint = false) => (errors[k] ? `f-${k}-hata` : hint ? `f-${k}-ipucu` : undefined);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="grid gap-6 md:grid-cols-2"
    >
      <Field id="f-name" label="Ad soyad" error={errors.name?.message}>
        <input
          id="f-name"
          autoComplete="name"
          placeholder="Ayşe Yılmaz"
          aria-invalid={!!errors.name}
          aria-describedby={describe("name")}
          className={cn(inputCls, errors.name ? "border-danger/70" : "border-line")}
          {...register("name")}
        />
      </Field>

      <Field id="f-phone" label="Telefon" error={errors.phone?.message} hint="Onay için sizi bu numaradan arayacağız.">
        <Controller
          control={control}
          name="phone"
          render={({ field }) => (
            <input
              id="f-phone"
              name={field.name}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="0 (5__) ___ __ __"
              aria-invalid={!!errors.phone}
              aria-describedby={describe("phone", true)}
              className={cn(inputCls, "tabular-nums", errors.phone ? "border-danger/70" : "border-line")}
              value={field.value}
              onBlur={field.onBlur}
              ref={field.ref}
              onChange={(e) => field.onChange(formatTrPhone(e.target.value))}
            />
          )}
        />
      </Field>

      <Field id="f-email" label="E-posta" error={errors.email?.message}>
        <input
          id="f-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="ayse@ornek.com"
          aria-invalid={!!errors.email}
          aria-describedby={describe("email")}
          className={cn(inputCls, errors.email ? "border-danger/70" : "border-line")}
          {...register("email")}
        />
      </Field>

      <div className="md:col-span-2">
        <Field id="f-note" label="Not (isteğe bağlı)" error={errors.note?.message}>
          <textarea
            id="f-note"
            rows={4}
            placeholder="Mekân, konsept, kaç kişi olacağınız…"
            aria-invalid={!!errors.note}
            aria-describedby={describe("note")}
            className={cn(inputCls, "resize-y py-3", errors.note ? "border-danger/70" : "border-line")}
            {...register("note")}
          />
        </Field>
      </div>
      {/* Enter ile gönderim için görünmez buton */}
      <button type="submit" tabIndex={-1} aria-hidden className="hidden" />
    </form>
  );
});
