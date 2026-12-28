import Image from "next/image";
import { Suspense } from "react";
import { getMenu } from "@/lib/shop/api";
import { AnnouncementBar, Header } from "./header";
import { HeaderAccount } from "./header-account";

/**
 * The header with the shop's categories (for the phone menu; read from the
 * API, cached for about a minute) and the buyer's account and cart
 * (personal, filled in per visit).
 */
export async function SiteHeader() {
  const menu = await getMenu();
  return (
    <Header
      menu={menu ?? []}
      account={
        <Suspense fallback={<span className="h-11 w-32" />}>
          <HeaderAccount />
        </Suspense>
      }
    />
  );
}

/** Shown for a moment while the header loads: the same bars with the logo. */
export function HeaderFallback() {
  return (
    <>
      <AnnouncementBar />
      <div className="sticky top-0 z-30 bg-white">
        <div className="wrap">
          <div className="flex h-[100px] items-center border-b border-jh-line max-lg:h-20">
            <Image
              src="/images/figma/logo.png"
              alt="Jana Human Hair"
              width={317}
              height={140}
              className="h-[78px] w-auto [filter:contrast(1.35)_saturate(1.3)] max-lg:h-[60px]"
            />
          </div>
        </div>
      </div>
    </>
  );
}
