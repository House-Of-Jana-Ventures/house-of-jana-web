import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BlurWords, CountUp, Reveal, SettleImage } from "@/components/motion/motion";
import { ShopCard } from "@/components/shop/shop-card";
import { getMenu, getProducts, getShopRules } from "@/lib/shop/api";
import { categoryOfProduct } from "@/lib/shop/categories";

/**
 * The home page of the Figma design: the hero with the promise and the
 * portrait, four numbers, the collection (the shop's own products), the
 * family's story, how ordering works in three steps, and an invitation to
 * ask for a bulk quote. Quiet motion: the title comes into focus word by
 * word, the numbers count up, sections rise in as they're reached.
 */
export default function HomePage() {
  return (
    <>
      <section>
        <div className="grid lg:grid-cols-[757fr_683fr]">
          <div className="flex flex-col bg-jh-light px-5 pt-14 pb-10 sm:px-8 lg:min-h-[650px] lg:pt-[68px] lg:pr-10 lg:pl-[max(4rem,calc(50vw-720px+4rem))]">
            <Reveal y={10}>
              <p className="eyebrow">Indian human hair · Manufacturer &amp; exporter</p>
            </Reveal>
            <h1 className="mt-9 max-w-[560px] text-[2.75rem] leading-[1.12] text-jh-navy sm:text-[3.5rem] xl:text-[3.875rem]">
              <BlurWords text={"Rooted in craft.\nMade for your business."} delay={0.15} />
            </h1>
            <Reveal delay={0.55}>
              <p className="mt-8 max-w-sm text-[0.9375rem] leading-[1.6] text-jh-ink">
                Natural human hair for salons, wig makers and extension brands. Direct from Midnapore.
              </p>
            </Reveal>
            <Reveal delay={0.7}>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link href="/shop" className="btn-navy whitespace-pre">
                  {"Explore the collection  ↗"}
                </Link>
                <Link href="/wholesale" className="link-arrow whitespace-pre">
                  {"Request a bulk quote  ↗"}
                </Link>
              </div>
            </Reveal>
            <p className="mt-auto pt-14 text-[0.625rem] uppercase text-jh-navy">50+ years of family craft</p>
          </div>
          <div className="relative min-h-[420px] overflow-hidden bg-white">
            <SettleImage className="absolute inset-0">
              <Image
                src="/images/figma/home-hero.png"
                alt="A woman with long, natural black hair in a blue dress"
                fill
                priority
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover object-[78%_center]"
              />
            </SettleImage>
          </div>
        </div>
      </section>

      <Suspense fallback={<Numbers bulkMinQty={10} />}>
        <LiveNumbers />
      </Suspense>

      <Suspense fallback={null}>
        <Collection />
      </Suspense>

      <section aria-labelledby="story-heading" className="wrap mt-16 lg:mt-24">
        <Reveal>
          <div className="grid gap-8 bg-jh-light px-8 py-12 lg:grid-cols-[1fr_420px] lg:items-end lg:px-14 lg:py-16">
            <div>
              <p className="eyebrow">Our story</p>
              <h2 id="story-heading" className="mt-6 text-[2.5rem] text-jh-navy sm:text-[3rem]">
                Five decades. One family craft.
              </h2>
            </div>
            <div>
              <p className="text-[0.9375rem] leading-[1.6] text-jh-ink">
                Hand-sorted and drawn in Purba Midnapore. A legacy carried forward, strand by strand.
              </p>
              <Link href="/about" className="link-arrow mt-7 whitespace-pre">
                {"Meet Jana Human Hair  ↗"}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="steps-heading" className="wrap mt-16 lg:mt-24">
        <h2 id="steps-heading" className="eyebrow font-sans">
          From our workshop to your business
        </h2>
        <ol className="mt-8 grid gap-10 sm:grid-cols-3">
          {[
            ["Choose", "Texture, length & finish"],
            ["Quote", "Automatic bulk pricing"],
            ["Receive", "India & worldwide"],
          ].map(([title, text], i) => (
            <Reveal key={title} as="li" delay={i * 0.1} className="flex gap-6">
              <span className="pt-2 text-xs text-jh-deep">0{i + 1}</span>
              <span>
                <span className="block font-heading text-[1.75rem] leading-[1.18] text-jh-navy">{title}</span>
                <span className="mt-3 block text-[0.8125rem] text-jh-ink">{text}</span>
              </span>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="wrap mt-20 mb-10 lg:mt-28">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 bg-jh-light px-8 py-10 sm:flex-row sm:items-center sm:px-9 sm:py-12">
            <div>
              <h2 className="text-[2.1rem] text-jh-navy">Your next collection starts here.</h2>
              <p className="mt-3 text-[0.8125rem] text-jh-ink">Samples, custom colour &amp; private labelling.</p>
            </div>
            <Link href="/wholesale" className="btn-navy shrink-0 whitespace-pre">
              {"Request a bulk quote  ↗"}
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}

async function LiveNumbers() {
  const rules = await getShopRules();
  return <Numbers bulkMinQty={rules?.bulkMinQty ?? 10} />;
}

/** The four numbers under the hero (the bulk minimum is the shop's own); they count up when seen. */
function Numbers({ bulkMinQty }: { bulkMinQty: number }) {
  const numbers = [
    ["100%", "Natural human hair"],
    ["50+", "Years of craftsmanship"],
    ["4", "Continents served"],
    [`${bulkMinQty}+`, "Pieces for bulk pricing"],
  ];
  return (
    <section aria-label="Jana Human Hair in numbers" className="wrap">
      <dl className="grid grid-cols-2 gap-y-8 border-b border-jh-line py-8 lg:grid-cols-4">
        {numbers.map(([value, label]) => (
          <div key={label} className="flex flex-col">
            <dt className="order-2 mt-3 text-[0.75rem] text-jh-ink">{label}</dt>
            <dd className="order-1 font-heading text-[2rem] leading-none text-jh-navy">
              <CountUp value={value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** "The collection": the shop's own products (hidden until some are on sale). */
async function Collection() {
  const [page, menu] = await Promise.all([getProducts({}), getMenu()]);
  const items = page?.items.slice(0, 4) ?? [];
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="collection-heading" className="wrap mt-16 lg:mt-14">
      <Reveal>
        <p className="eyebrow">The collection</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <h2 id="collection-heading" className="text-[2.5rem] text-jh-navy">
            Exceptional hair. Direct supply.
          </h2>
          <Link href="/shop" className="link-arrow text-xs whitespace-pre">
            {"View all products  ↗"}
          </Link>
        </div>
      </Reveal>
      <ul className="mt-8 grid gap-x-12 gap-y-14 sm:grid-cols-2">
        {items.map((product, i) => (
          <Reveal key={product.id} as="li" delay={(i % 2) * 0.12}>
            <ShopCard product={product} category={categoryOfProduct(menu, product.slug)?.name} compact />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
