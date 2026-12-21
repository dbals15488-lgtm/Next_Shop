import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/mypage/", "/cart/", "/order/", "/api/"],
      },
    ],
    sitemap: "https://nextshop-beryl.vercel.app/sitemap.xml",
  };
}
