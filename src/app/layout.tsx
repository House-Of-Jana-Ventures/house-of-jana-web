import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import { Suspense } from "react";
import { ContactProvider } from "@/components/contact/contact-context";
import { ContactWidget } from "@/components/contact/contact-widget";
import { Footer } from "@/components/site/footer";
import { HeaderFallback, SiteHeader } from "@/components/site/site-header";
import { site } from "@/content/site";
import "./globals.css";

/** The Figma design (2026-11): Lora for headings, Inter for everything else. */
const sans = Inter({ variable: "--font-inter", subsets: ["latin"] });
const serif = Lora({ variable: "--font-lora", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Jana Human Hair | Natural Human Hair Manufacturer & Exporter, India",
    template: "%s | Jana Human Hair",
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    siteName: site.name,
    locale: "en_IN",
    type: "website",
    images: [{ url: "/images/banners/home.webp", width: 1366, height: 768, alt: site.name }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#e9f1fa" };

/** The business, for search engines. */
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  logo: `${site.url}/images/logo.png`,
  description: site.description,
  email: site.email,
  telephone: site.phones[0],
  address: {
    "@type": "PostalAddress",
    streetAddress: "7th Floor, Auto Mall, Unit 709, Action Area IID, Newtown",
    addressLocality: "Kolkata",
    addressRegion: "West Bengal",
    postalCode: "700161",
    addressCountry: "IN",
  },
  contactPoint: site.phones.map((phone) => ({
    "@type": "ContactPoint",
    telephone: phone,
    email: site.email,
    contactType: "sales",
  })),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* Without JavaScript, nothing waits for an animation to appear. */}
        <noscript>
          <style>{`[data-reveal]{visibility:visible!important;opacity:1!important;transform:none!important}.blur-text span{opacity:1!important;filter:none!important;transform:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organization).replace(/</g, String.fromCharCode(92) + "u003c"),
          }}
        />
        <a
          href="#main"
          className="sr-only z-50 rounded-sm bg-jh-navy px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <ContactProvider>
          <Suspense fallback={<HeaderFallback />}>
            <SiteHeader />
          </Suspense>
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
            {children}
          </main>
          <Footer />
          <Suspense fallback={null}>
            <ContactWidget />
          </Suspense>
        </ContactProvider>
      </body>
    </html>
  );
}
