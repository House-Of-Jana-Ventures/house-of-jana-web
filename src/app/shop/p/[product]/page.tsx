import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/shop/catalog";
import { ShopUnavailable } from "@/components/shop/shop-card";
import { ProductView } from "@/components/shop/product-view";
import { site } from "@/content/site";
import { getProduct } from "@/lib/shop/api";
import { richTextToPlain } from "@/lib/shop/rich-text";
import type { ShopProduct } from "@/lib/shop/types";

export async function generateMetadata({ params }: PageProps<"/shop/p/[product]">): Promise<Metadata> {
  const { product: slug } = await params;
  const product = await getProduct(slug);
  if (typeof product === "string") return { title: "Shop" };
  const image = product.images[0]?.urls.large;
  return {
    title: `${product.name} | Shop`,
    description:
      product.shortDescription ??
      (product.description ? summary(product.description) : null) ??
      `${product.name} from Jana Human Hair, per ${product.unitLabel}: bulk prices from ${product.bulkMinQty} pieces.`,
    alternates: { canonical: `/shop/p/${product.slug}` },
    openGraph: image ? { images: [{ url: image }] } : undefined,
  };
}

/** The description's first words, for search results (about 160 characters). */
function summary(description: string): string {
  const plain = richTextToPlain(description).replace(/\s+/g, " ");
  return plain.length > 160 ? `${plain.slice(0, 157).replace(/\s+\S*$/, "")}…` : plain;
}

export default function ProductPage(props: PageProps<"/shop/p/[product]">) {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <ProductContent {...props} />
    </Suspense>
  );
}

/** Product facts for search engines: the price range and whether it can be ordered. */
function productJsonLd(product: ShopProduct) {
  const all = product.variants.flatMap((v) => [Number(v.singlePrice), Number(v.bulkPrice)]);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription ?? (product.description ? richTextToPlain(product.description) : undefined),
    image: product.images.map((i) => i.urls.large),
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: Math.min(...all).toFixed(2),
      highPrice: Math.max(...all).toFixed(2),
      offerCount: product.variants.length,
      availability: product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
}

async function ProductContent({ params }: PageProps<"/shop/p/[product]">) {
  const { product: slug } = await params;
  const product = await getProduct(slug);
  if (product === "missing") notFound();
  if (product === "unavailable") {
    return (
      <div className="wrap py-16">
        <ShopUnavailable />
      </div>
    );
  }
  const category = product.categories[0];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd(product)).replace(/</g, String.fromCharCode(92) + "u003c"),
        }}
      />
      <div className="wrap pt-7">
        <Breadcrumb
          items={[
            { label: "Products", href: "/shop" },
            ...(category ? [{ label: category.name, href: `/shop/${category.slug}` }] : []),
            { label: product.name },
          ]}
        />
        <div className="mt-10">
          <Suspense>
            <ProductView product={product} />
          </Suspense>
        </div>
      </div>
      <section className="wrap mt-24 mb-16">
        <div className="flex flex-col items-start justify-between gap-5 bg-jh-light px-7 py-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[1.6875rem] text-jh-navy">Made for your business.</h2>
            <p className="mt-3 text-[0.8125rem] text-jh-ink">Custom colour &amp; private labelling on request.</p>
          </div>
          <Link href="/contact" className="link-arrow shrink-0 whitespace-pre sm:mr-20">
            {"Talk to our trade desk  ↗"}
          </Link>
        </div>
      </section>
    </>
  );
}
