import { cn } from "@/lib/cn";

/**
 * Metni kelimelere böler; her kelime maskeli bir kutuda durur.
 * Animasyon için [data-word] öğeleri yPercent 110 → 0 kaydırılır.
 * Ekran okuyucular bütün cümleyi tek seferde okur.
 */
export function SplitWords({ text, className, wordClassName }: { text: string; className?: string; wordClassName?: string }) {
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="mask-line inline-block align-top">
          <span data-word className={cn("inline-block will-change-transform", wordClassName)}>
            {w}
          </span>
          {" "}
        </span>
      ))}
    </span>
  );
}
