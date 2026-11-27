import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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

/** Our story, as in the Figma design. */
export default function AboutPage() {
  return (
    <div className="wrap pb-16">
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_408px] lg:items-end">
        <div>
          <p className="eyebrow">{site.legalName}</p>
          <h1 className="mt-7 text-[3rem] text-jh-navy sm:text-[3.875rem]">Five decades. One family craft.</h1>
        </div>
        <p className="text-[1.0625rem] leading-[1.5] text-jh-ink lg:mb-8">
          From a village in Purba Midnapore to salons, brands and wig makers across four continents.
        </p>
      </div>

      <figure className="mt-12">
        <div className="relative h-[280px] sm:h-[450px]">
          <Image
            src="/images/figma/artisan-community.png"
            alt="The Jana Human Hair community gathered in Purba Midnapore"
            fill
            sizes="(min-width: 1440px) 1312px, 100vw"
            className="object-cover"
          />
        </div>
        <figcaption className="eyebrow mt-4">Purba Midnapore, West Bengal</figcaption>
      </figure>

      <section aria-labelledby="roots" className="mt-16">
        <h2 id="roots" className="text-[2.5625rem] text-jh-navy">
          Our roots. Our responsibility.
        </h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {VALUES.map(([title, text], i) => (
            <li key={title} className="border-t border-jh-line pt-6">
              <span className="text-xs text-jh-deep">0{i + 1}</span>
              <h3 className="mt-5 text-[1.5625rem] text-jh-navy">{title}</h3>
              <p className="mt-5 max-w-xs text-sm leading-[1.5] text-jh-ink">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20 grid bg-jh-light lg:grid-cols-[628fr_684fr]">
        <div className="relative min-h-[300px] lg:min-h-[355px]">
          <Image
            src="/images/figma/family-and-team.png"
            alt="Sritanu Jana with the Jana Human Hair team"
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
        </div>
        <figure className="px-8 py-10 lg:px-14">
          <p className="eyebrow">A legacy, carried forward</p>
          <blockquote className="mt-6 font-heading text-[2rem] leading-[1.18] text-jh-navy">
            “A timeless tradition that honours beauty, craftsmanship, and you.”
          </blockquote>
          <figcaption className="mt-8">
            <span className="block text-sm text-jh-navy">Sritanu Jana</span>
            <span className="mt-2 block text-xs text-jh-ink">CEO · Jana Human Hair</span>
          </figcaption>
        </figure>
      </section>

      <section className="mt-16 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[2.125rem] text-jh-navy">From our workshop. For your business.</h2>
          <p className="mt-4 text-sm text-jh-ink">Manufacturer · B2B exporter · Private labelling</p>
        </div>
        <Link href="/wholesale" className="btn-navy w-[234px] shrink-0 whitespace-pre">
          {"Work with Jana  ↗"}
        </Link>
      </section>
    </div>
  );
}
