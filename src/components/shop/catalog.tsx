import Link from "next/link";
import type { ReactNode } from "react";
import { categoryTrail } from "@/lib/shop/categories";
import type { MenuCategory } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

/**
 * The shop's listing pages in the Figma design: a light-blue introduction,
 * the categories on the left, the products two across, and a band about
 * bulk prices.
 */

/** The introduction: where you are, the title, a line, and how many products. */
export function CatalogIntro({ trail, title, intro, count }: { trail: ReactNode; title: string; intro: string; count?: string }) {
  return (
    <section className="bg-jh-light">
      <div className="wrap pt-7 pb-10">
        {trail}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="mt-6 text-[2.75rem] text-jh-navy sm:text-[3.5rem]">{title}</h1>
            <p className="mt-5 text-[0.9375rem] text-jh-ink">{intro}</p>
          </div>
          {count ? (
            <p role="status" className="text-[0.625rem] text-jh-ink uppercase sm:mr-6">
              {count}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** "HOME / PRODUCTS / K TIP": links up the way, the current page last. */
export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[0.625rem] text-jh-ink uppercase">
      <ol className="flex flex-wrap gap-1">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex gap-1">
            {i > 0 ? <span aria-hidden>/</span> : null}
            {item.href ? (
              <Link href={item.href} className="hover:text-jh-navy hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The left column: the categories (nested on the way to the current one), any filters, and a custom-request note. */
export function CatalogSidebar({
  menu,
  current,
  children,
}: {
  menu: MenuCategory[];
  current: string | null;
  children?: ReactNode;
}) {
  const open = new Set((current ? categoryTrail(menu, current) ?? [] : []).map((c) => c.id));
  return (
    <aside className="flex flex-col gap-10">
      <nav aria-label="Categories">
        <p className="eyebrow">Categories</p>
        <ul className="mt-4 flex flex-col gap-1">
          <li>
            <CategoryLink href="/shop" name="All products" active={current === null} />
          </li>
          <CategoryBranch categories={menu} current={current} open={open} depth={0} />
        </ul>
      </nav>
      {children}
      <div className="max-lg:hidden">
        <p className="text-[0.5625rem] text-jh-deep uppercase">Need something custom?</p>
        <p className="mt-4 font-heading text-2xl leading-[1.18] text-jh-navy">
          Your shade.
          <br />
          Your label.
        </p>
        <p className="mt-4 text-xs leading-[1.5] text-jh-ink">
          Colour &amp; private labelling
          <br />
          on request.
        </p>
        <Link href="/wholesale" className="link-arrow mt-6 text-xs whitespace-pre">
          {"Request a quote  ↗"}
        </Link>
      </div>
    </aside>
  );
}

function CategoryLink({ href, name, active, depth = 0 }: { href: string; name: string; active: boolean; depth?: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      style={depth > 0 ? { paddingLeft: `${0.75 + depth * 0.9}rem` } : undefined}
      className={cn(
        "-mx-3 block px-3 py-2 text-sm text-jh-ink transition-colors hover:text-jh-navy",
        active && "bg-jh-light text-jh-deep hover:text-jh-deep",
      )}
    >
      {name}
    </Link>
  );
}

/** One level of the list; the branch leading to the current category shows the level below. */
function CategoryBranch({
  categories,
  current,
  open,
  depth,
}: {
  categories: MenuCategory[];
  current: string | null;
  open: Set<string>;
  depth: number;
}) {
  return (
    <>
      {categories.map((category) => (
        <li key={category.id}>
          <CategoryLink href={`/shop/${category.slug}`} name={category.name} active={current === category.slug} depth={depth} />
          {open.has(category.id) && category.children.length > 0 ? (
            <ul className="flex flex-col gap-1">
              <CategoryBranch categories={category.children} current={current} open={open} depth={depth + 1} />
            </ul>
          ) : null}
        </li>
      ))}
    </>
  );
}

/** The line above the products: where they come from, and the shop's bulk rule. */
export function ProductsLead({ bulkMinQty }: { bulkMinQty: number }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <p className="text-[0.8125rem] text-jh-ink">Direct from our workshop</p>
      <p className="text-[0.6875rem] text-jh-deep">Bulk pricing from {bulkMinQty} pieces</p>
    </div>
  );
}

/** "Better quantities. Better prices.": the bulk rule, and a way to ask for a quote. */
export function BulkBand() {
  return (
    <section className="wrap mt-20 mb-16">
      <div className="flex flex-col items-start justify-between gap-5 bg-jh-light px-7 py-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl text-jh-navy">Better quantities. Better prices.</h2>
          <p className="mt-3 text-xs text-jh-ink">Mix lengths &amp; textures of the same product to reach its bulk minimum.</p>
        </div>
        <Link href="/wholesale" className="link-arrow shrink-0 whitespace-pre sm:mr-20">
          {"Request a bulk quote  ↗"}
        </Link>
      </div>
    </section>
  );
}

/** "Page 2 of 3" with Previous / Next, when there is more than one page. */
export function Pages({ page, totalPages, href }: { page: number; totalPages: number; href: (n: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between border-t border-jh-line pt-5 text-sm">
      <span className="text-jh-ink">
        Page <strong className="font-normal text-jh-navy">{page}</strong> of {totalPages}
      </span>
      <span className="flex gap-6">
        {page > 1 ? (
          <Link href={href(page - 1)} className="link-arrow">
            ← Previous
          </Link>
        ) : null}
        {page < totalPages ? (
          <Link href={href(page + 1)} className="link-arrow">
            Next →
          </Link>
        ) : null}
      </span>
    </nav>
  );
}
