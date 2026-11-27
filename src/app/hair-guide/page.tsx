import type { Metadata } from "next";
import Link from "next/link";
import { BlurWords, Reveal, SpotlightCard } from "@/components/motion/motion";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Hair guide",
  description:
    "Remy or Non-Remy, single or double drawn: a clear guide to choosing human hair for your business, from Jana Human Hair.",
  alternates: { canonical: "/hair-guide" },
};

const SECTIONS = [
  {
    eyebrow: "01 / Cuticle alignment",
    title: "Remy or Non-Remy?",
    cards: [
      { tag: "Premium grade", name: "Remy", lines: ["Single donor. Cuticles in one direction.", "Smooth, with less tangling."], tinted: true },
      { tag: "Value grade", name: "Non-Remy", lines: ["Multiple sources. Aligned in processing.", "Affordable, full volume."], tinted: false },
    ],
  },
  {
    eyebrow: "02 / Density & finish",
    title: "Single or double drawn?",
    cards: [
      { tag: "Natural taper", name: "Single drawn", lines: ["A natural mix of strand lengths.", "Soft, tapered ends."], tinted: false },
      { tag: "Full root to tip", name: "Double drawn", lines: ["Shorter strands removed by hand.", "Even fullness from root to tip."], tinted: true },
    ],
  },
];

/** The Jana hair guide of the Figma design: two comparisons and an invitation to try samples. */
export default function HairGuidePage() {
  return (
    <>
      <section className="bg-jh-light">
        <div className="wrap py-10 lg:pt-10 lg:pb-14">
          <p className="eyebrow">The Jana hair guide</p>
          <h1 className="mt-7 text-[3rem] text-jh-navy sm:text-[3.875rem]">
            <BlurWords text="Know your hair." delay={0.1} />
          </h1>
          <p className="mt-5 text-base text-jh-ink">A clear guide to choosing for your business.</p>
        </div>
      </section>
      {SECTIONS.map((section, i) => (
        <section key={section.title} aria-labelledby={`guide-${i}`} className={cn("wrap", i === 0 ? "mt-12" : "mt-14")}>
          <p className="eyebrow">{section.eyebrow}</p>
          <h2 id={`guide-${i}`} className="mt-4 text-[2.25rem] text-jh-navy">
            {section.title}
          </h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-2">
            {section.cards.map((card, ci) => (
              <Reveal key={card.name} as="li" delay={ci * 0.12}>
                <SpotlightCard className={cn("h-full border border-jh-line px-7 pt-6 pb-10", card.tinted ? "bg-jh-light" : "bg-white")}>
                  <p className="eyebrow">{card.tag}</p>
                  <h3 className="mt-5 text-[2rem] text-jh-navy">{card.name}</h3>
                  <p className="mt-8 text-[0.9375rem] text-jh-ink">{card.lines[0]}</p>
                  <p className="mt-3 text-sm text-jh-ink">{card.lines[1]}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </ul>
        </section>
      ))}
      <section className="wrap mt-20 mb-16">
        <div className="flex flex-col items-start justify-between gap-6 bg-jh-light px-8 py-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[2rem] text-jh-navy">Find your perfect match.</h2>
            <p className="mt-4 text-sm text-jh-ink">Explore textures and lengths with samples first.</p>
          </div>
          <Link href="/wholesale" className="btn-navy shrink-0 whitespace-pre sm:mr-16">
            {"Ask about samples  ↗"}
          </Link>
        </div>
      </section>
    </>
  );
}
