import Image from "next/image";
import type { ReactNode } from "react";

/** Where to go after signing in, and an item waiting to be added, carried between the sign-in pages. */
export function carriedQuery(next: string, add: string): string {
  return `?next=${encodeURIComponent(next)}${add ? `&add=${encodeURIComponent(add)}` : ""}`;
}

/**
 * The sign-in and create-account pages of the Figma design: a light-blue
 * panel on the left (a line for salons and brands, and the campaign photo)
 * beside the form.
 */
export function TradeAuthLayout({
  panelTitle,
  panelText,
  tall = false,
  eyebrow,
  title,
  intro,
  children,
}: {
  panelTitle: ReactNode;
  panelText: ReactNode;
  /** The longer form (create account): a taller panel and photo. */
  tall?: boolean;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="wrap grid gap-12 py-10 lg:grid-cols-[624fr_480fr] lg:gap-[112px] lg:pb-14">
      <aside className="flex flex-col overflow-hidden bg-jh-light max-lg:order-2">
        <div className="px-8 pt-7 pb-10">
          <p className="eyebrow">For salons, brands &amp; wig makers</p>
          <p className="mt-9 font-heading text-[2.375rem] leading-[1.18] text-jh-navy sm:text-[2.6875rem]">{panelTitle}</p>
          <p className="mt-7 text-[0.9375rem] leading-[1.5] text-jh-ink">{panelText}</p>
        </div>
        <div className={tall ? "relative mt-auto aspect-[624/558]" : "relative mt-auto aspect-[624/328]"}>
          <Image
            src="/images/figma/campaign.png"
            alt=""
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            className={tall ? "object-cover object-[78%_center]" : "object-cover object-center"}
          />
        </div>
      </aside>
      <div className="lg:pt-6">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-6 text-[2.5rem] text-jh-navy sm:text-[3.0625rem]">{title}</h1>
        {intro ? <div className="mt-4 text-sm leading-[1.5] text-jh-ink">{intro}</div> : null}
        <div className="mt-12">{children}</div>
      </div>
    </div>
  );
}

/** The narrow pages (forgot and reset password): one centred column. */
export function AuthCard({ eyebrow = "Account access", title, intro, children }: { eyebrow?: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section className="wrap py-14">
      <div className="mx-auto max-w-[576px]">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-6 text-[2.375rem] text-jh-navy sm:text-[2.6875rem]">{title}</h1>
        {intro ? <div className="mt-5 text-sm leading-[1.5] text-jh-ink">{intro}</div> : null}
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
