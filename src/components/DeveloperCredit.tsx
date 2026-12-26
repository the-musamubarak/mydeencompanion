import { CharityIcon as HandHeart } from '@/components/icons/AppIcons';
import { DEVELOPER_NAME } from '@/lib/appInfo';
import { cn } from '@/lib/utils';

/**
 * The developer credit with the sadaqah jariyah request. `compact` is the two-line version for the foot of the
 * welcome screens; the full card sits on the About page.
 */
export function DeveloperCredit({ compact = false, className }: { compact?: boolean; className?: string }) {
  if (compact) {
    return (
      <div className={cn('text-center', className)}>
        <p className="text-[0.78rem] text-muted-foreground">Developed and maintained by</p>
        <p className="text-[0.92rem] font-semibold text-violet-deep">{DEVELOPER_NAME}</p>
        <p className="mx-auto mt-1 max-w-[19rem] text-[0.75rem] leading-relaxed text-muted-foreground">
          Made as a sadaqah jariyah. Whenever it benefits you, please remember the developer in your duʿā.
        </p>
      </div>
    );
  }
  return (
    <section aria-labelledby="sadaqah-heading" className={cn('overflow-hidden rounded-[1.25rem] border border-[#F9B091]/60 bg-[#FFF4EE] dark:border-[#F9B091]/25 dark:bg-[#2A1A2E]', className)}>
      <div className="flex items-start gap-3.5 p-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[0.85rem] bg-[#F9B091] text-[#240F4F]">
          <HandHeart className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="sadaqah-heading" className="text-[1.05rem] font-semibold text-foreground">A sadaqah jariyah</h2>
          <p className="mt-1.5 text-[0.92rem] leading-relaxed text-foreground/90">
            This app is free, with no adverts, and was made as a sadaqah jariyah: a charity whose reward continues for as long as
            people benefit from it.
          </p>
          <p className="mt-2 text-[0.92rem] leading-relaxed text-foreground/90">
            Whenever you read, listen or pray with it, please make duʿā for the developer, <span className="font-semibold">{DEVELOPER_NAME}</span>,
            for their family, and for everyone who helps it reach others.
          </p>
        </div>
      </div>
      <figure className="border-t border-[#F9B091]/50 px-5 py-4 dark:border-[#F9B091]/20">
        <blockquote className="text-[0.88rem] italic leading-relaxed text-muted-foreground">
          “When a person dies, their deeds come to an end except for three: a continuing charity, knowledge that is benefited
          from, or a righteous child who prays for them.”
        </blockquote>
        <figcaption className="mt-1.5 text-[0.78rem] font-medium text-saffron-ink dark:text-[#F9B091]">Sahih Muslim 1631</figcaption>
      </figure>
    </section>
  );
}
