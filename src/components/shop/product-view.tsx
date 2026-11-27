"use client";

import { ImageOff, Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { useContact } from "@/components/contact/contact-context";
import { addToCart, loadCart } from "@/lib/cart/actions";
import type { Cart } from "@/lib/cart/types";
import { clampQuantity, quote, rupees, startingQuantity } from "@/lib/shop/prices";
import { isRichText, sanitizeRichText } from "@/lib/shop/rich-text";
import type { ShopProduct, ShopVariant } from "@/lib/shop/types";
import { choose, findVariant, startingChoice, valueState } from "@/lib/shop/variants";
import { cn } from "@/lib/utils";

/**
 * The interactive part of a product page: the gallery, option pickers,
 * both prices, a quantity box that shows which price applies, Add to cart
 * (signed out: sign in first, then the item is added and the cart opens)
 * and the quote button. The chosen variant is kept in the address (?v=SKU).
 */
export function ProductView({ product }: { product: ShopProduct }) {
  const params = useSearchParams();
  const { openContact } = useContact();
  const [choice, setChoice] = useState(() => startingChoice(product.options, product.variants, params.get("v")));
  const variant = findVariant(product.options, product.variants, choice) ?? product.variants[0];
  // Starts at the bulk minimum, so the bulk price shows first; "−" goes below it.
  const [quantity, setQuantity] = useState(() => startingQuantity(product.bulkMinQty, maxFor(variant)));
  const images = useMemo(() => photosFor(product, variant), [product, variant]);
  const [shown, setShown] = useState<string | null>(null);
  const main = images.find((i) => i.id === shown) ?? images[0];
  const max = maxFor(variant);
  const total = quote(quantity, variant, product.bulkMinQty);
  const router = useRouter();
  const [adding, startAdding] = useTransition();
  const [addNote, setAddNote] = useState<string | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const reopened = useRef(false);

  // Back from signing in with the item added (?added=1): show the cart once.
  useEffect(() => {
    if (params.get("added") !== "1" || reopened.current) return;
    reopened.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete("added");
    window.history.replaceState(null, "", url);
    setDrawerOpen(true);
    void loadCart().then((loaded) => {
      if (!loaded) return;
      setCart(loaded);
      setAdded(loaded.lines.find((l) => l.variantId === variant.id)?.id ?? null);
    });
  }, [params, variant.id]);

  const add = () =>
    startAdding(async () => {
      setAddNote(null);
      const result = await addToCart(variant.id, quantity, `/shop/p/${product.slug}?v=${encodeURIComponent(variant.sku)}`);
      if (result.ok) {
        setCart(result.cart);
        setAdded(result.cart.lines.find((l) => l.variantId === variant.id)?.id ?? null);
        setDrawerOpen(true);
        router.refresh();
      } else if ("signIn" in result) router.push(result.signIn);
      else setAddNote(result.message);
    });

  const pick = (name: string, value: string) => {
    const next = choose(product.options, product.variants, choice, name, value);
    setChoice(next);
    setShown(null);
    const picked = findVariant(product.options, product.variants, next);
    if (picked) {
      const url = new URL(window.location.href);
      url.searchParams.set("v", picked.sku);
      window.history.replaceState(null, "", url);
    }
  };

  // Options with one value are facts ("Colour: Black"); the rest are choices.
  const choices = product.options.filter((o) => o.values.length > 1);
  const facts = product.options.filter((o) => o.values.length === 1);
  const category = product.categories[0];

  return (
    <div className="grid gap-12 lg:grid-cols-[624fr_624fr] lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-36 lg:self-start">
        <div className="relative aspect-[624/668] bg-jh-light">
          <div className="absolute inset-x-[4.5%] top-[3.6%] bottom-[3.6%]">
            {main ? (
              <Image
                key={main.id}
                src={main.urls.large}
                alt={main.altText ?? `${product.name}, ${variant.label}`}
                fill
                unoptimized
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-contain motion-safe:animate-in motion-safe:fade-in"
              />
            ) : (
              <span className="flex size-full items-center justify-center text-jh-ink">
                <ImageOff aria-hidden className="size-10" />
              </span>
            )}
          </div>
        </div>
        {images.length > 1 ? (
          <ul className="mt-4 flex gap-3 overflow-x-auto pb-1" aria-label="More photos">
            {images.map((image, i) => (
              <li key={image.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setShown(image.id)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={image.id === main?.id}
                  className={cn(
                    "relative block size-20 overflow-hidden bg-jh-light ring-2 ring-transparent transition focus-visible:outline-2 focus-visible:outline-jh-bright",
                    image.id === main?.id && "ring-jh-navy",
                  )}
                >
                  <Image src={image.urls.thumbnail} alt="" fill unoptimized sizes="80px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="eyebrow mt-5">Handcrafted in Purba Midnapore</p>
      </div>

      {/* Details */}
      <div>
        {category ? <p className="eyebrow">{category.name}</p> : null}
        <h1 className="mt-4 text-[2.375rem] text-jh-navy sm:text-[3rem]">{product.name}</h1>
        <Availability variant={variant} />
        <div className="mt-6 h-px bg-jh-line" />

        {product.options.length === 0 ? (
          <p className="mt-8 text-[1.0625rem] text-jh-navy">Standard</p>
        ) : null}
        {!variant.available ? (
          <div className="mt-5 text-sm leading-[1.5] text-jh-ink">
            <p>Ask our trade desk about availability.</p>
            <p className="mt-5 max-w-xs">Sold out for now. Ask for a quote and we&apos;ll tell you when it&apos;s back.</p>
          </div>
        ) : null}
        {choices.map((option) => (
          <fieldset key={option.name} className="mt-6">
            <legend className="mb-3 text-xs text-jh-ink">{option.name}</legend>
            <div className="flex flex-wrap gap-3">
              {option.values.map((value) => {
                const state = valueState(product.options, product.variants, choice, option.name, value);
                const checked = choice[option.name] === value;
                return (
                  <label
                    key={value}
                    className={cn(
                      "flex h-10 min-w-[78px] cursor-pointer items-center justify-center px-5 text-[0.8125rem] transition-colors select-none",
                      "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-jh-bright",
                      checked ? "bg-jh-navy text-white" : "bg-jh-light text-jh-navy hover:bg-jh-soft",
                      !checked && state === "other" && "text-jh-ink",
                    )}
                  >
                    <input
                      type="radio"
                      name={`option-${option.name}`}
                      value={value}
                      checked={checked}
                      onChange={() => pick(option.name, value)}
                      className="sr-only"
                    />
                    {value}
                    {state === "other" && !checked ? <span className="sr-only"> (changes other choices)</span> : null}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
        {facts.length > 0 ? (
          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6">
            {facts.map((option) => (
              <div key={option.name}>
                <dt className="text-xs text-jh-ink">{option.name}</dt>
                <dd className="mt-2.5 text-sm text-jh-navy">{option.values[0]}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {/* Prices */}
        <section aria-label="Prices" className="mt-9">
          <div className="grid gap-4 sm:grid-cols-2">
            <PriceTier
              active={total.tier === "single"}
              title={product.bulkMinQty > 2 ? `1–${product.bulkMinQty - 1} pieces` : "1 piece"}
              price={variant.singlePrice}
              unit={product.unitLabel}
            />
            <PriceTier
              bulk
              active={total.tier === "bulk"}
              title={`${product.bulkMinQty}+ pieces · Bulk`}
              price={variant.bulkPrice}
              unit={product.unitLabel}
            />
          </div>

          <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
            <div>
              <label htmlFor="quantity" className="block text-xs text-jh-ink">
                Quantity ({product.unitLabel})
              </label>
              <div className="mt-3 flex h-12 w-[164px] items-center justify-between bg-jh-light px-1">
                <button
                  type="button"
                  aria-label="One less"
                  onClick={() => setQuantity((q) => clampQuantity(q - 1, max))}
                  className="flex size-10 items-center justify-center text-lg text-jh-navy hover:bg-jh-soft"
                >
                  −
                </button>
                <input
                  id="quantity"
                  inputMode="numeric"
                  value={quantity}
                  onChange={(e) => setQuantity(clampQuantity(e.target.value, max))}
                  className="h-10 w-14 bg-transparent text-center text-[0.9375rem] text-jh-navy tabular-nums outline-none"
                />
                <button
                  type="button"
                  aria-label="One more"
                  onClick={() => setQuantity((q) => clampQuantity(q + 1, max))}
                  className="flex size-10 items-center justify-center text-lg text-jh-navy hover:bg-jh-soft"
                >
                  +
                </button>
              </div>
            </div>
            <p aria-live="polite" className="text-[0.6875rem] text-jh-ink sm:w-[207px]">
              <span className="block font-heading text-[1.875rem] leading-[1.18] text-jh-navy tabular-nums">{rupees(total.total)}</span>
              <span className="mt-1.5 block">
                {quantity} × {rupees(total.unitPrice)} · {total.tier === "bulk" ? "Bulk price" : "Single price"}
              </span>
            </p>
          </div>
          <p className="mt-4 text-xs text-jh-deep">
            {total.toBulk > 0
              ? `Add ${total.toBulk} more for the bulk price. Every ${product.name} in your order counts${product.options.length > 0 ? `, whatever the ${listWords(product.options.map((o) => o.name.toLowerCase()))}` : ""}.`
              : "The bulk price applies."}
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {variant.available ? (
              <button type="button" onClick={add} disabled={adding} aria-busy={adding} className="btn-navy h-[50px]">
                {adding ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null} Add to cart
              </button>
            ) : (
              <button type="button" disabled className="h-[50px] rounded-[4px] bg-jh-soft text-[0.8125rem] text-jh-ink">
                Sold out
              </button>
            )}
            <button
              type="button"
              aria-haspopup="dialog"
              className="btn-pale h-[50px] whitespace-pre"
              onClick={() =>
                openContact(`${product.name}: ${variant.label} (${variant.sku}), ${quantity} × ${product.unitLabel}`)
              }
            >
              {"Ask for a quote  ↗"}
            </button>
          </div>
          {addNote ? (
            <p role="alert" className="mt-4 bg-destructive/10 px-4 py-2 text-sm text-destructive">
              {addNote}
            </p>
          ) : null}
          <p className="mt-6 text-[0.6875rem] leading-[1.9] text-jh-ink">
            Prices include GST. Shipping added at checkout.
            <br />
            For orders outside India, we quote shipping.
          </p>
        </section>

        {product.description ? (
          <section aria-labelledby="about-heading" className="mt-12 border-t border-jh-line pt-8">
            <h2 id="about-heading" className="text-2xl text-jh-navy">
              About this product
            </h2>
            {isRichText(product.description) ? (
              <div
                className="rich-text mt-4 text-sm leading-relaxed text-jh-ink"
                // Cleaned to bold, italic, sizes, lists, paragraphs and breaks (lib/shop/rich-text).
                dangerouslySetInnerHTML={{ __html: sanitizeRichText(product.description) ?? "" }}
              />
            ) : (
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-jh-ink">{product.description}</p>
            )}
          </section>
        ) : null}
        {Object.keys(product.attributes).length > 0 ? (
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {Object.entries(product.attributes).map(([name, value]) => (
              <div key={name} className="contents">
                <dt className="text-jh-navy">{name}</dt>
                <dd className="text-jh-ink">{value}</dd>
              </div>
            ))}
            <dt className="text-jh-navy">SKU</dt>
            <dd className="font-mono text-jh-ink">{variant.sku}</dd>
          </dl>
        ) : null}
      </div>
      <CartDrawer cart={cart} added={added} open={drawerOpen} onOpenChange={setDrawerOpen} onCart={setCart} />
    </div>
  );
}

function PriceTier({
  active,
  bulk = false,
  title,
  price,
  unit,
}: {
  active: boolean;
  bulk?: boolean;
  title: string;
  price: string;
  unit: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[4px] border px-5 pt-3.5 pb-4",
        bulk ? "border-jh-deep bg-jh-light" : "border-jh-line bg-white",
      )}
    >
      <p className={cn("text-xs", bulk ? "text-jh-deep" : "text-jh-ink")}>{title}</p>
      <p className="mt-3 font-heading text-[2rem] leading-[1.18] text-jh-navy tabular-nums">{rupees(price)}</p>
      <p className="mt-2 text-[0.6875rem] text-jh-ink">per {unit}</p>
      {active ? <p className="sr-only">This price applies to the quantity chosen.</p> : null}
    </div>
  );
}

/** The line under the name: made to order, in stock, or sold out. */
function Availability({ variant }: { variant: ShopVariant }) {
  if (variant.stockMode === "MADE_TO_ORDER") {
    return (
      <p className="mt-4 text-xs text-jh-deep">
        Made to order{variant.leadTimeDays ? `, ships in about ${variant.leadTimeDays} days` : ""}
      </p>
    );
  }
  return variant.available ? (
    <p className="mt-4 text-xs text-jh-deep">
      In stock{variant.maxQuantity !== null ? ` (${variant.maxQuantity} available)` : ""}
    </p>
  ) : (
    <p className="mt-4 text-xs text-jh-deep">Sold out for now</p>
  );
}

/** The variant's own photos first, then the product's general ones (others' photos hidden). */
function photosFor(product: ShopProduct, variant: ShopVariant) {
  const own = product.images.filter((i) => i.variantId === variant.id);
  const general = product.images.filter((i) => i.variantId === null);
  return [...own, ...general];
}

/** ["texture", "draw", "length"] → "texture, draw or length". */
function listWords(words: string[]): string {
  return words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`;
}

/** The most of this variant that can be ordered: its stock when sold from stock, otherwise no limit. */
function maxFor(variant: ShopVariant): number | null {
  return variant.stockMode === "IN_STOCK" ? Math.max(variant.maxQuantity ?? 0, 0) : null;
}
