import { cacheLife } from "next/cache";
import Link from "next/link";
import type { ReactNode } from "react";
import { site, telHref } from "@/content/site";
import { getMenu } from "@/lib/shop/api";

/** This year, captured when the page is built and refreshed daily. */
async function thisYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const LINK = "text-[0.8125rem] text-white hover:underline";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-sans text-[0.625rem] text-jh-mist uppercase">{title}</h2>
      <ul className="mt-6 flex flex-col gap-3.5">{children}</ul>
    </div>
  );
}

/**
 * The navy footer of the Figma design: JANA / HUMAN HAIR, the shop's
 * categories, the company pages and how to reach us.
 */
export async function Footer() {
  const [year, menu] = await Promise.all([thisYear(), getMenu()]);
  return (
    <footer className="bg-jh-navy text-white print:hidden">
      <div className="wrap">
        <div className="grid gap-10 pt-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1fr_220px_250px_366px] lg:gap-0">
          <div>
            <p className="font-heading text-[2.0625rem] leading-none">JANA</p>
            <p className="mt-3 text-[0.6875rem]">HUMAN HAIR</p>
            <p className="mt-7 font-heading text-[0.9375rem] text-jh-mist">From Midnapore, to the world.</p>
            <p className="mt-3 text-[0.6875rem] text-jh-mist">A unit of {site.legalName}</p>
          </div>
          <Column title="Explore">
            <li>
              <Link href="/shop" className={LINK}>
                Products
              </Link>
            </li>
            {(menu ?? []).map((category) => (
              <li key={category.id}>
                <Link href={`/shop/${category.slug}`} className={LINK}>
                  {category.name}
                </Link>
              </li>
            ))}
          </Column>
          <Column title="Company">
            <li>
              <Link href="/about" className={LINK}>
                Our story
              </Link>
            </li>
            <li>
              <Link href="/wholesale" className={LINK}>
                Wholesale
              </Link>
            </li>
            <li>
              <Link href="/hair-guide" className={LINK}>
                Hair guide
              </Link>
            </li>
            <li>
              <Link href="/contact" className={LINK}>
                Contact
              </Link>
            </li>
          </Column>
          <Column title="Let’s talk">
            <li>
              <a href={`mailto:${site.email}`} className={LINK}>
                {site.email}
              </a>
            </li>
            {site.phones.map((phone) => (
              <li key={phone}>
                <a href={telHref(phone)} className={LINK}>
                  {phone}
                </a>
              </li>
            ))}
          </Column>
        </div>
        <div className="flex flex-col gap-2 border-t border-[#35506b] py-6 text-[0.625rem] text-jh-mist sm:flex-row sm:justify-between">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <p className="uppercase">Purba Midnapore, West Bengal · India</p>
        </div>
      </div>
    </footer>
  );
}
