import type { Metadata } from "next";
import Link from "next/link";
import { BlurWords, Reveal, SpotlightCard } from "@/components/motion/motion";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Jana Human Hair: five decades of one family's craft in Purba Midnapore, West Bengal. Manufacturer, B2B exporter and private labelling for salons, brands and wig makers on four continents.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  ["A family legacy", "Founded by Shri Bishnupada Jana & Smt Manimala Jana."],
  ["Made by hand", "Sorted and drawn by skilled artisans in Purba Midnapore."],
  ["Responsibly sourced", "Temple-sourced hair. Fair wages. Good working conditions."],
];

/** Our story, as in the Figma design, without photos (owner, 2026-11-27). */
export default function AboutPage() {
  return (
    <div className="wrap pb-16">
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_408px] lg:items-end">
        <div>
          <Reveal y={10}>
            <p className="eyebrow">{site.legalName}</p>
          </Reveal>
          <h1 className="mt-7 text-[3rem] text-jh-navy sm:text-[3.875rem]">
            <BlurWords text={"Five decades.\nOne family craft."} delay={0.1} />
          </h1>
        </div>
        <Reveal delay={0.4}>
          <p className="text-[1.0625rem] leading-[1.5] text-jh-ink lg:mb-8">
            From a village in Purba Midnapore to salons, brands and wig makers across four continents.
          </p>
        </Reveal>
      </div>

      <Reveal delay={0.5}>
        <p className="eyebrow mt-14 border-t border-jh-line pt-4">Purba Midnapore, West Bengal</p>
      </Reveal>

      <section aria-labelledby="roots" className="mt-14">
        <Reveal>
          <h2 id="roots" className="text-[2.5625rem] text-jh-navy">
            Our roots. Our responsibility.
          </h2>
        </Reveal>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {VALUES.map(([title, text], i) => (
            <Reveal key={title} as="li" delay={i * 0.1}>
              <SpotlightCard className="h-full border-t border-jh-line pt-6 pb-4">
                <span className="text-xs text-jh-deep">0{i + 1}</span>
                <h3 className="mt-5 text-[1.5625rem] text-jh-navy">{title}</h3>
                <p className="mt-5 max-w-xs text-sm leading-[1.5] text-jh-ink">{text}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </ol>
      </section>

      <Reveal as="section" className="mt-20 bg-jh-light px-8 py-12 lg:px-14 lg:py-14">
        <figure className="max-w-3xl">
          <p className="eyebrow">A legacy, carried forward</p>
          <blockquote className="mt-6 font-heading text-[2rem] leading-[1.18] text-jh-navy sm:text-[2.375rem]">
            “A timeless tradition that honours beauty, craftsmanship, and you.”
          </blockquote>
          <figcaption className="mt-8">
            <span className="block text-sm text-jh-navy">Sritanu Jana</span>
            <span className="mt-2 block text-xs text-jh-ink">CEO · Jana Human Hair</span>
          </figcaption>
        </figure>
      </Reveal>

      <Reveal as="section" className="mt-16 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[2.125rem] text-jh-navy">From our workshop. For your business.</h2>
          <p className="mt-4 text-sm text-jh-ink">Manufacturer · B2B exporter · Private labelling</p>
        </div>
        <Link href="/wholesale" className="btn-navy w-[234px] shrink-0 whitespace-pre">
          {"Work with Jana  ↗"}
        </Link>
      </Reveal>
    </div>
  );
}
