import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumb, BulkBand, CatalogIntro, CatalogSidebar, Pages, ProductsLead } from "@/components/shop/catalog";
import { ShopCard, ShopGrid, ShopOpeningSoon, ShopUnavailable } from "@/components/shop/shop-card";
import { getMenu, getProducts, getShopRules } from "@/lib/shop/api";
import { categoryOfProduct } from "@/lib/shop/categories";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Buy natural human hair from Jana Human Hair: direct supply, transparent bulk pricing, crafted in Midnapore.",
  alternates: { canonical: "/shop" },
};

/** All products (the Figma design): the categories beside every product on sale. */
export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <ShopContent {...props} />
    </Suspense>
  );
}

async function ShopContent({ searchParams }: PageProps<"/shop">) {
  const query = await searchParams;
  const page = Math.max(1, Number(query.page) || 1);
  const [menu, products, rules] = await Promise.all([getMenu(), getProducts({ page }), getShopRules()]);
  const total = products?.total ?? 0;

  return (
    <>
      <CatalogIntro
        trail={<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Products" }]} />}
        title="Hair, for your business."
        intro="Direct supply. Transparent bulk pricing. Crafted in Midnapore."
        count={products && total > 0 ? `${total} product${total === 1 ? "" : "s"}` : undefined}
      />
      <section aria-labelledby="results-heading" className="wrap mt-12">
        <h2 id="results-heading" className="sr-only">
          Products
        </h2>
        {menu === null || products === null ? (
          <ShopUnavailable />
        ) : menu.length === 0 || products.items.length === 0 ? (
          <ShopOpeningSoon />
        ) : (
          <div className="grid gap-12 lg:grid-cols-[228px_1fr] lg:gap-[52px]">
            <CatalogSidebar menu={menu} current={null} />
            <div className="flex flex-col gap-6">
              <ProductsLead bulkMinQty={rules?.bulkMinQty ?? 10} />
              <ShopGrid>
                {products.items.map((product) => (
                  <li key={product.id}>
                    <ShopCard product={product} category={categoryOfProduct(menu, product.slug)?.name} />
                  </li>
                ))}
              </ShopGrid>
              <Pages page={products.page} totalPages={products.totalPages} href={(n) => `/shop?page=${n}`} />
            </div>
          </div>
        )}
      </section>
      <BulkBand />
    </>
  );
}
