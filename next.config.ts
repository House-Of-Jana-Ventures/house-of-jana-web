import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The contact button sits bottom left, so Next.js's own badge (development only) goes right.
  devIndicators: { position: "bottom-right" },
  cacheComponents: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Addresses from the old WordPress site.
  async redirects() {
    return [
      { source: "/thankyou", destination: "/", permanent: true },
      // One way in since 2026-11-27: a code by email (no passwords, no separate sign-up).
      { source: "/register", destination: "/sign-in", permanent: false },
      { source: "/forgot-password", destination: "/sign-in", permanent: false },
      { source: "/reset-password", destination: "/sign-in", permanent: false },
      { source: "/account/password", destination: "/account/security", permanent: true },
      // Removed in phase J3: the range is in the shop, the community story on About.
      { source: "/products", destination: "/shop", permanent: true },
      { source: "/community-initiatives", destination: "/about", permanent: true },
      { source: "/hello-world", destination: "/", permanent: true },
      { source: "/category/:path*", destination: "/", permanent: true },
      { source: "/tag/:path*", destination: "/", permanent: true },
      { source: "/author/:path*", destination: "/", permanent: true },
      { source: "/elementor-hf/:path*", destination: "/", permanent: true },
      { source: "/0x:id", destination: "/", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
