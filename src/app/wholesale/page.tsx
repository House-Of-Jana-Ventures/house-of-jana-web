import type { Metadata } from "next";
import { BulkQuote } from "@/components/home/bulk-quote";
import { BlurWords, Reveal } from "@/components/motion/motion";
import { site, telHref } from "@/content/site";

export const metadata: Metadata = {
  title: "Wholesale",
  description:
    "Bulk and trade orders from Jana Human Hair: custom bleaching and colour, private labels, samples to bulk shipments, India and worldwide. Quote replies within 2 hours.",
  alternates: { canonical: "/wholesale" },
};

/** The bulk & trade desk of the Figma design: what we offer beside the quote form. */
export default function WholesalePage() {
  return (
    <div className="wrap grid gap-12 py-12 lg:grid-cols-[440px_1fr] lg:gap-16">
      <div className="lg:pt-3">
        <p className="eyebrow">Bulk &amp; trade desk</p>
        <h1 className="mt-8 text-[3rem] text-jh-navy sm:text-[3.375rem]">
          <BlurWords text={"Let’s grow\nyour business."} delay={0.1} />
        </h1>
        <p className="mt-8 text-[1.0625rem] leading-[1.5] text-jh-ink">
          For salons, wig makers, extension brands &amp; importers.
        </p>
        <div className="mt-12 h-px bg-jh-line" />
        <h2 className="eyebrow mt-9 font-sans">Your business. Your finish.</h2>
        <ul className="mt-6 flex flex-col gap-5 text-[0.9375rem] text-jh-navy">
          <li>Custom bleaching &amp; colour</li>
          <li>Private labels &amp; branded wraps</li>
          <li>Samples to bulk shipments</li>
          <li>India &amp; worldwide delivery</li>
        </ul>
        <div className="mt-20 bg-jh-light px-6 py-6">
          <p className="font-heading text-[2.375rem] leading-[1.18] text-jh-navy">2 hours</p>
          <p className="mt-5 text-[0.8125rem] text-jh-ink">Quote replies by email or WhatsApp.</p>
        </div>
        <p className="eyebrow mt-14">Prefer to talk?</p>
        <a href={telHref(site.phones[0])} className="mt-4 block font-heading text-2xl text-jh-navy hover:underline">
          {site.phones[0]}
        </a>
        <a href={`mailto:${site.email}`} className="mt-4 block text-sm text-jh-ink hover:underline">
          {site.email}
        </a>
      </div>
      <Reveal delay={0.2}>
        <BulkQuote />
      </Reveal>
    </div>
  );
}
