import { cn } from '@/lib/utils';

/** One side of the flourish: a leafy scroll that ends in a stem pointing at the text. */
function Flourish({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 72 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* open lens that the vines grow from */}
      <path d="M3 20c9 0 11-11 21-11 8 0 10 7 6 11 4 4 2 11-6 11-10 0-12-11-21-11Z" />
      {/* inner leaf */}
      <path d="M10 20c5-4 10-4 14-1-4 3-9 4-14 1Z" />
      {/* tendrils */}
      <path d="M24 9c2-5 8-6 11-3" />
      <path d="M24 31c2 5 8 6 11 3" />
      <path d="M33 20c4-6 9-7 14-4" />
      <path d="M33 20c4 6 9 7 14 4" />
      {/* stem to the text */}
      <path d="M33 20h31" />
      <circle cx="54" cy="20" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="64" cy="20" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function OrnamentBismillah({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2 px-4 py-4 text-[hsl(var(--gold))]", className)}>
      <Flourish className="h-9 w-16 shrink-0" />
      <p
        className="font-quran text-[1.35rem] leading-relaxed text-foreground sm:text-3xl"
        dir="rtl"
        lang="ar"
      >
        بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
      </p>
      <Flourish className="h-9 w-16 shrink-0 -scale-x-100" />
    </div>
  );
}
