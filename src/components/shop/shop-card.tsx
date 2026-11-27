import { ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { rupees } from "@/lib/shop/prices";
import type { ProductCard } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

/** "₹6 / 100g", or "from ₹1,200 / Piece" when the price varies by option. */
export function priceText(range: { min: string; max: string }, unit: string): string {
  return `${range.min === range.max ? "" : "from "}${rupees(range.min)} / ${unit}`;
}

/** "Sold out for now", "In stock" or "Made to order". */
export function availabilityText(product: Pick<ProductCard, "available" | "inStock">): string {
  if (!product.available) return "Sold out for now";
  return product.inStock ? "In stock" : "Made to order";
}

/**
 * A product in a listing, as in the Figma design: the photo with its
 * availability, the category, the name and "View details", and the two
 * prices (below the bulk minimum, and the bulk price from it). `compact` is
 * the home page's version: one line with the bulk price.
 */
export function ShopCard({
  product,
  category,
  compact = false,
}: {
  product: ProductCard;
  /** The category's name, shown above the product's. */
  category?: string | null;
  compact?: boolean;
}) {
  const min = product.bulkMinQty;
  const unit = product.unitLabel;
  return (
    <Link
      href={`/shop/p/${product.slug}`}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-jh-bright"
    >
      <span className="relative block aspect-[504/325] overflow-hidden bg-white">
        {product.image ? (
          // The API already serves resized WebP copies.
          <Image
            src={product.image.large}
            alt={product.imageAlt ?? ""}
            fill
            unoptimized
            sizes="(min-width: 1024px) 35vw, 90vw"
            className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <span className="flex size-full items-center justify-center bg-jh-light text-jh-ink">
            <ImageOff aria-hidden className="size-8" />
          </span>
        )}
        <span className="absolute top-3.5 left-3.5 bg-white px-3 py-1 text-[0.6875rem] text-jh-navy">
          {availabilityText(product)}
        </span>
      </span>
      {category ? <span className="eyebrow mt-5 block">{category}</span> : null}
      <span className={cn("flex items-baseline justify-between gap-4", category ? "mt-2" : "mt-5")}>
        <span className="font-heading text-[1.625rem] leading-[1.18] text-jh-navy">{product.name}</span>
        <span aria-hidden className="link-arrow shrink-0 text-xs whitespace-pre group-hover:underline">
          {compact ? "Explore  ↗" : "View details  ↗"}
        </span>
      </span>
      {compact ? (
        <>
          <span className="mt-4 block text-sm text-jh-navy">{priceText(product.prices.bulk, unit)}</span>
          <span className="mt-1 block text-[0.625rem] text-jh-ink">
            {min}+ pieces · GST included
          </span>
        </>
      ) : (
        <>
          <span className="mt-4 block h-px bg-jh-line" />
          <span className="mt-4 grid grid-cols-2 gap-4">
            <span>
              <span className="block text-[0.6875rem] text-jh-ink">{min > 2 ? `1–${min - 1}` : "1"} pieces</span>
              <span className="mt-1 block text-base text-jh-navy">{priceText(product.prices.single, unit)}</span>
            </span>
            <span>
              <span className="block text-[0.6875rem] text-jh-deep">{min}+ pieces · Bulk</span>
              <span className="mt-1 block text-base text-jh-deep">{priceText(product.prices.bulk, unit)}</span>
            </span>
          </span>
          <span className="mt-2 block text-[0.625rem] text-jh-ink">GST included</span>
        </>
      )}
    </Link>
  );
}

/** Product cards, two across (as in the design). */
export function ShopGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cn("grid gap-x-6 gap-y-14 sm:grid-cols-2", className)}>{children}</ul>;
}

/** Shown when the shop's data can't be read right now. */
export function ShopUnavailable() {
  return (
    <div role="status" className="bg-jh-light p-8 text-center">
      <h2 className="text-2xl text-jh-navy">The shop is being updated</h2>
      <p className="mt-3 text-sm text-jh-ink">
        Please check back in a few minutes, or contact us and we&apos;ll send you prices directly.
      </p>
    </div>
  );
}

/** Shown before any product is on sale. */
export function ShopOpeningSoon() {
  return (
    <div role="status" className="bg-jh-light p-8 text-center">
      <h2 className="text-2xl text-jh-navy">Our online shop opens soon</h2>
      <p className="mt-3 text-sm text-jh-ink">
        Prices and products are being added. In the meantime, ask us for a quote.
      </p>
    </div>
  );
}
