/**
 * Jana Human Hair: the business details used across the site (header,
 * footer, contact form, search engines). From janahumanhair.com, 2026-10-09.
 */
export const site = {
  name: "Jana Human Hair",
  legalName: "House of Jana Ventures Pvt. Ltd.",
  tagline: "From the heart of Midnapore to the world",
  url: "https://janahumanhair.com",
  description:
    "Jana Human Hair, a unit of House of Jana Ventures Pvt. Ltd., manufactures and exports natural human hair from West Bengal: Non-Remy double drawn, Virgin Remy single drawn, wefts, extensions and wigs.",
  email: "contact@janahumanhair.com",
  phones: ["+91 80176 79521", "+91 82829 06789"],
  /** Opens a WhatsApp chat with the business. */
  whatsapp: "https://wa.me/message/IASCSFPAAMA6J1",
  addresses: [
    {
      label: "Warehouse",
      lines: ["Neturia, Atattar, Math Chandipur", "Purba Midnapore, West Bengal 721633"],
    },
    {
      label: "Corporate office",
      lines: [
        "7th Floor, Auto Mall, Unit 709",
        "Action Area IID, Newtown",
        "Kolkata, West Bengal 700161",
      ],
    },
  ],
} as const;

/** The thin bar above the header (the Figma design). */
export const announcement = "Temple-sourced. Handcrafted in India. Shipped worldwide.";

/** The main menu (the Figma design). */
export const nav: readonly { label: string; href: string }[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/shop" },
  { label: "Our story", href: "/about" },
  { label: "Wholesale", href: "/wholesale" },
  { label: "Hair guide", href: "/hair-guide" },
  { label: "Contact", href: "/contact" },
];

/** "+91 80176 79521" → "tel:+918017679521". */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
