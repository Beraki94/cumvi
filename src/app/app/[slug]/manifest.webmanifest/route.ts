import type { NextRequest } from "next/server";
import { INITIAL_TENANTS, resolveTenantByHostOrSlug } from "@/lib/mock-data";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const tenant = resolveTenantByHostOrSlug(INITIAL_TENANTS, slug);

  const name = tenant ? tenant.name : slug.replace(/-/g, " ");
  const primary = tenant?.theme.primary ?? "#0F172A";
  const tagline = tenant?.tagline ?? "Held until delivered. Powered by Cumvi.";

  return Response.json(
    {
      id: `/app/${slug}`,
      name: `${name} — Cumvi`,
      short_name: name.slice(0, 14),
      description: tagline,
      start_url: `/app/${slug}`,
      scope: `/app/${slug}`,
      display: "standalone",
      background_color: primary,
      theme_color: primary,
      orientation: "portrait",
      icons: [
        {
          src: "/brand/cumvi-icon.png",
          sizes: "1024x1024",
          type: "image/png",
          purpose: "any maskable",
        },
      ],
    },
    {
      headers: {
        "Content-Type": "application/manifest+json",
      },
    }
  );
}
