import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb, BulkBand, CatalogIntro, CatalogSidebar, Pages, ProductsLead } from "@/components/shop/catalog";
import { ShopCard, ShopGrid, ShopUnavailable } from "@/components/shop/shop-card";
import { findCategory, getFilters, getMenu, getProducts, getShopRules } from "@/lib/shop/api";
import { categoryOfProduct, categoryTrail } from "@/lib/shop/categories";
import { formatSelected, listingHref, parseSelected, toggle } from "@/lib/shop/filters";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category: slug } = await params;
  const category = findCategory(await getMenu(), slug);
  if (!category) return { title: "Shop" };
  return {
    title: `${category.name} | Shop`,
    description:
      category.description ??
      `${category.name} from Jana Human Hair: natural human hair with lower bulk prices for larger orders.`,
    alternates: { canonical: `/shop/${category.slug}` },
  };
}

export default function CategoryPage(props: PageProps<"/shop/[category]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CategoryContent {...props} />
    </Suspense>
  );
}

const CHIP = "rounded-[3px] border border-jh-field bg-white px-3 py-1.5 text-xs text-jh-navy transition-colors hover:bg-jh-light";
const CHIP_ON = "border-jh-navy bg-jh-navy text-white hover:bg-jh-navy";

/**
 * One category (the Figma design): the categories and this category's
 * filters on the left, the chosen filters as removable tags, and the
 * products two across.
 */
async function CategoryContent({ params, searchParams }: PageProps<"/shop/[category]">) {
  const [{ category: slug }, query] = await Promise.all([params, searchParams]);
  const menu = await getMenu();
  const category = findCategory(menu, slug);
  if (!category) {
    if (menu === null) {
      return (
        <div className="wrap py-16">
          <ShopUnavailable />
        </div>
      );
    }
    notFound();
  }

  const selected = parseSelected(query.options);
  const available = query.available === "1";
  const page = Math.max(1, Number(query.page) || 1);
  const [filters, products, rules] = await Promise.all([
    getFilters(category.slug),
    getProducts({ category: category.slug, options: formatSelected(selected) || undefined, available, page }),
    getShopRules(),
  ]);
  const path = `/shop/${category.slug}`;
  const anyFilter = Object.keys(selected).length > 0 || available;
  const chosen = Object.entries(selected).flatMap(([name, values]) => values.map((value) => ({ name, value })));
  const pageHref = (n: number) => `${listingHref(path, selected, available)}${anyFilter ? "&" : "?"}page=${n}`;
  const above = (categoryTrail(menu, category.slug) ?? []).slice(0, -1);
  const total = products?.total ?? 0;

  return (
    <>
      <CatalogIntro
        trail={
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Products", href: "/shop" },
              ...above.map((parent) => ({ label: parent.name, href: `/shop/${parent.slug}` })),
              { label: category.name },
            ]}
          />
        }
        title={category.name}
        intro={category.description ?? "Direct supply. Transparent bulk pricing. Crafted in Midnapore."}
        count={products ? `${total} product${total === 1 ? "" : "s"}` : undefined}
      />

      <section aria-labelledby="results-heading" className="wrap mt-12">
        <h2 id="results-heading" className="sr-only">
          Products
        </h2>
        <div className="grid gap-12 lg:grid-cols-[228px_1fr] lg:gap-[52px]">
          <CatalogSidebar menu={menu ?? []} current={category.slug}>
            {filters && filters.options.length > 0 ? (
              <div className="flex flex-col gap-6">
                {filters.options.map((option) => (
                  <div key={option.name} role="group" aria-label={option.name}>
                    <p className="eyebrow mb-3">{option.name}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {option.values.map((value) => {
                        const on = selected[option.name]?.includes(value) ?? false;
                        return (
                          <Link
                            key={value}
                            href={listingHref(path, toggle(selected, option.name, value), available)}
                            aria-current={on ? "true" : undefined}
                            scroll={false}
                            className={cn(CHIP, on && CHIP_ON)}
                          >
                            {value}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <Link
                  href={listingHref(path, selected, !available)}
                  aria-current={available ? "true" : undefined}
                  scroll={false}
                  className={cn(CHIP, "self-start", available && CHIP_ON)}
                >
                  Can be ordered now
                </Link>
                {anyFilter ? (
                  <Link href={path} scroll={false} className="link-arrow text-xs">
                    Clear filters
                  </Link>
                ) : null}
              </div>
            ) : null}
          </CatalogSidebar>

          <div className="flex flex-col gap-6">
            {products === null ? (
              <ShopUnavailable />
            ) : (
              <>
                <ProductsLead bulkMinQty={rules?.bulkMinQty ?? 10} />
                {category.children.length > 0 ? (
                  <nav aria-label={`Inside ${category.name}`} className="flex flex-wrap gap-2">
                    {category.children.map((child) => (
                      <Link key={child.id} href={`/shop/${child.slug}`} className={CHIP}>
                        {child.name} <span className="text-jh-ink">{child.productCount}</span>
                      </Link>
                    ))}
                  </nav>
                ) : null}
                {chosen.length > 0 || available ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-jh-ink">Chosen:</span>
                    {chosen.map(({ name, value }) => (
                      <Link
                        key={`${name}:${value}`}
                        href={listingHref(path, toggle(selected, name, value), available)}
                        scroll={false}
                        aria-label={`Remove ${name}: ${value}`}
                        className={CHIP}
                      >
                        {value} ×
                      </Link>
                    ))}
                    {available ? (
                      <Link href={listingHref(path, selected, false)} scroll={false} aria-label="Remove: can be ordered now" className={CHIP}>
                        Can be ordered now ×
                      </Link>
                    ) : null}
                  </div>
                ) : null}
                {products.items.length === 0 ? (
                  <p className="bg-jh-light p-8 text-center text-sm text-jh-ink">
                    Nothing matches these choices.{" "}
                    <Link href={path} className="text-jh-navy underline">
                      Clear filters
                    </Link>
                  </p>
                ) : (
                  <ShopGrid>
                    {products.items.map((product) => (
                      <li key={product.id}>
                        <ShopCard product={product} category={categoryOfProduct(menu, product.slug)?.name ?? category.name} />
                      </li>
                    ))}
                  </ShopGrid>
                )}
                <Pages page={products.page} totalPages={products.totalPages} href={pageHref} />
              </>
            )}
          </div>
        </div>
      </section>
      <BulkBand />
    </>
  );
}
