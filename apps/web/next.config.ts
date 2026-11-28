import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  transpilePackages: ["@resto-hub/ui", "@resto-hub/types", "@resto-hub/utils", "@resto-hub/db"],
  compress: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        protocol: "https",
        hostname: "*.supabase.in",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
      },
      ...[
        "visitjapanwithme.com",
        "kiatravels.com",
        "rstatic.enjoytokyo.jp",
        "images.gmanews.tv",
        "stat.ameba.jp",
        "machinagi.com",
        "photo.paine0602.com",
        "pds.exblog.jp",
        "photos.smugmug.com",
        "4.bp.blogspot.com",
        "rimage.gnst.jp",
        "www.japankuru.com",
        "images.microcms-assets.io",
        "d1uzk9o9cg136f.cloudfront.net",
        "cdn-ak.f.st-hatena.com",
        "kids-static.rurubu.jp",
      ].map((hostname) => ({ protocol: "https" as const, hostname })),
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/api/feed",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=3600" }],
      },
    ];
  },
  async rewrites() {
    if (process.env.NODE_ENV !== "production" && process.env.VERCEL !== "1") {
      return [];
    }
    const ADMIN_URL = process.env.ADMIN_URL || "https://sdmtsd-resto-admin.vercel.app";
    return [
      {
        source: "/admin",
        destination: `${ADMIN_URL}/admin`,
      },
      {
        source: "/admin/:path*",
        destination: `${ADMIN_URL}/admin/:path*`,
      },
      {
        source: "/:locale(ja|en)/admin",
        destination: `${ADMIN_URL}/admin/:locale`,
      },
      {
        source: "/:locale(ja|en)/admin/:path*",
        destination: `${ADMIN_URL}/admin/:locale/:path*`,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
