"use client";

import { Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { announcement, nav, site, telHref } from "@/content/site";
import type { MenuCategory } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

/** The navy line above the header: the promise on the left, the trade desk on the right. */
export function AnnouncementBar() {
  return (
    <div className="bg-jh-navy text-white print:hidden">
      <div className="wrap flex h-8 items-center justify-between gap-4 text-[0.625rem] uppercase">
        <p className="truncate">{announcement}</p>
        <a href={telHref(site.phones[0])} className="hidden shrink-0 whitespace-pre hover:underline sm:block">
          {`Trade desk  ${site.phones[0]}`}
        </a>
      </div>
    </div>
  );
}

/**
 * The header of the Figma design: the logo, the menu (a 2px bright line
 * under the current page), Sign in and the cart (`account`, rendered on the
 * server) and a navy "Request a quote" button. On phones the menu slides
 * out from the right.
 */
export function Header({ menu = [], account }: { menu?: MenuCategory[]; account?: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md print:static">
        <div className="wrap">
          <div className="flex h-[100px] items-center gap-6 border-b border-jh-line max-lg:h-20">
            <Link href="/" className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-jh-bright">
              <Image
                src="/images/figma/logo.png"
                alt="Jana Human Hair home"
                width={317}
                height={140}
                priority
                // Bigger and crisper inside the same 100px (80px on phones) bar.
                className="h-[78px] w-auto [filter:contrast(1.35)_saturate(1.3)] max-lg:h-[60px]"
              />
            </Link>

            <nav aria-label="Main" className="mx-auto hidden lg:block">
              <ul className="flex items-center gap-2 xl:gap-6">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isCurrent(item.href) ? "page" : undefined}
                      className={cn(
                        "relative block px-3 py-3 text-[0.8125rem] whitespace-nowrap text-jh-navy transition-colors hover:text-jh-deep",
                        "after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-jh-bright after:opacity-0 after:transition-opacity",
                        isCurrent(item.href) && "after:opacity-100",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="ml-auto flex items-center gap-2 lg:ml-0">{account}</div>
            <Link href="/wholesale" className="btn-navy hidden w-44 whitespace-nowrap xl:inline-flex">
              Request a quote
            </Link>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                aria-label="Open menu"
                className="flex size-11 items-center justify-center rounded-sm text-jh-navy hover:bg-jh-light focus-visible:outline-2 focus-visible:outline-jh-bright lg:hidden"
              >
                <Menu aria-hidden className="size-6" />
              </SheetTrigger>
              <SheetContent side="right" className="w-[85%] bg-white p-6">
                <SheetTitle className="font-heading text-2xl font-normal">Menu</SheetTitle>
                <nav aria-label="Main">
                  <ul className="mt-2 flex flex-col">
                    {nav.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={isCurrent(item.href) ? "page" : undefined}
                          className={cn(
                            "block border-b border-jh-line px-1 py-3.5 text-base text-jh-navy",
                            isCurrent(item.href) && "text-jh-deep",
                          )}
                        >
                          {item.label}
                        </Link>
                        {item.href === "/shop" && menu.length > 0 ? (
                          <ul className="border-b border-jh-line py-2 pl-4">
                            {menu.map((category) => (
                              <li key={category.id}>
                                <Link
                                  href={`/shop/${category.slug}`}
                                  onClick={() => setMenuOpen(false)}
                                  className="block py-1.5 text-sm text-jh-ink hover:text-jh-navy"
                                >
                                  {category.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </nav>
                <Link href="/wholesale" onClick={() => setMenuOpen(false)} className="btn-navy mt-6 w-full">
                  Request a quote
                </Link>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
