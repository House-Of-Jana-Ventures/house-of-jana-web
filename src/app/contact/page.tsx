import type { Metadata } from "next";
import Link from "next/link";
import { BlurWords, Reveal } from "@/components/motion/motion";
import { site, telHref } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact us",
  description:
    "Contact Jana Human Hair: call, WhatsApp or email us, visit our warehouse in Purba Midnapore or our office in Kolkata, or ask for a bulk quote. We reply to quotes within 2 hours.",
  alternates: { canonical: "/contact" },
};

const mapLink = (lines: readonly string[]) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lines.join(", "))}`;

const FAQS = [
  ["Can I order samples?", "Yes. Start with a single piece at the single price."],
  ["Can you use my brand?", "Private labels and branded wraps are available on request."],
  ["Where do you ship?", "Across India and to customers on four continents."],
];

/** The contact page of the Figma design, with Jana's real details. */
export default function ContactPage() {
  const [warehouse, office] = site.addresses;
  return (
    <>
      <section className="bg-jh-light">
        <div className="wrap flex flex-col justify-between gap-4 py-10 sm:flex-row sm:items-end lg:pb-12">
          <div>
            <p className="eyebrow">Contact Jana Human Hair</p>
            <h1 className="mt-7 text-[2.75rem] text-jh-navy sm:text-[3.4375rem]">
              <BlurWords text="A direct line to our craft." delay={0.1} />
            </h1>
            <p className="mt-5 text-base text-jh-ink">Orders, samples or a new partnership. Let’s talk.</p>
          </div>
          <p className="eyebrow sm:mr-36">Quote replies within 2 hours</p>
        </div>
      </section>

      <section aria-label="Ways to reach us" className="wrap mt-14">
        <ul className="grid gap-12 md:grid-cols-3 md:gap-8">
          <li className="flex flex-col border-b border-jh-line pb-8">
            <p className="eyebrow">01 / Trade desk</p>
            <h2 className="mt-6 text-[1.8125rem] text-jh-navy">Call or WhatsApp</h2>
            <ul className="mt-6 text-base text-jh-ink">
              {site.phones.map((phone) => (
                <li key={phone}>
                  <a href={telHref(phone)} className="hover:underline">
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="link-arrow mt-auto pt-8 whitespace-pre">
              {"Chat on WhatsApp  ↗"}
            </a>
          </li>
          <li className="flex flex-col border-b border-jh-line pb-8">
            <p className="eyebrow">02 / Email</p>
            <h2 className="mt-6 text-[1.8125rem] text-jh-navy">Write to us</h2>
            <p className="mt-6 text-base text-jh-ink">{site.email}</p>
            <a href={`mailto:${site.email}`} className="link-arrow mt-auto pt-8 whitespace-pre">
              {"Send an email  ↗"}
            </a>
          </li>
          <li className="flex flex-col border-b border-jh-line pb-8">
            <p className="eyebrow">03 / Wholesale</p>
            <h2 className="mt-6 text-[1.8125rem] text-jh-navy">Build with Jana</h2>
            <p className="mt-6 text-base text-jh-ink">
              Custom colour. Private labels.
              <br />
              Samples &amp; bulk orders.
            </p>
            <Link href="/wholesale" className="link-arrow mt-auto pt-8 whitespace-pre">
              {"Request a quote  ↗"}
            </Link>
          </li>
        </ul>
      </section>

      <Reveal as="section" className="wrap mt-16">
        <p className="eyebrow">Find us</p>
        <h2 id="find-us" className="mt-5 text-[2.375rem] text-jh-navy">
          Rooted in West Bengal.
        </h2>
        <ul className="mt-9 grid gap-8 md:grid-cols-2">
          {[
            { tag: "Warehouse", town: "Purba Midnapore", lines: warehouse.lines },
            { tag: "Corporate office", town: "Kolkata", lines: office.lines },
          ].map((place) => (
            <li key={place.tag} className="bg-jh-light px-7 py-7">
              <p className="eyebrow">{place.tag}</p>
              <h3 className="mt-6 text-[1.9375rem] text-jh-navy">{place.town}</h3>
              <address className="mt-5 text-sm leading-[1.5] text-jh-ink not-italic">{place.lines.join(", ")}</address>
              <a href={mapLink(place.lines)} target="_blank" rel="noopener noreferrer" className="link-arrow mt-8 text-xs whitespace-pre">
                {"Open in Google Maps  ↗"}
              </a>
            </li>
          ))}
        </ul>
      </Reveal>

      <section aria-labelledby="good-to-know" className="wrap mt-16">
        <h2 id="good-to-know" className="eyebrow font-sans">
          Good to know
        </h2>
        <dl className="mt-8 grid gap-8 md:grid-cols-3">
          {FAQS.map(([q, a]) => (
            <div key={q}>
              <dt className="font-heading text-2xl text-jh-navy">{q}</dt>
              <dd className="mt-5 max-w-[395px] text-sm text-jh-ink">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap mt-20 mb-16">
        <div className="flex flex-col items-start justify-between gap-5 bg-jh-light px-7 py-6 sm:flex-row sm:items-center">
          <h2 className="text-[1.75rem] text-jh-navy">Ready to source with Jana?</h2>
          <Link href="/wholesale" className="btn-navy w-[221px] shrink-0 whitespace-pre sm:mr-16">
            {"Request a quote  ↗"}
          </Link>
        </div>
      </section>
    </>
  );
}
