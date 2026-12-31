import { headers } from "next/headers";
import type { NextRequest } from "next/server";
import { INITIAL_TENANTS, resolveTenantByHostOrSlug } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  const headersList = await headers();
  const host =
    headersList.get("x-forwarded-host") ?? headersList.get("host") ?? "";
  const slugParam = request.nextUrl.searchParams.get("slug") ?? undefined;

  const tenant = resolveTenantByHostOrSlug(INITIAL_TENANTS, slugParam, host);

  if (tenant) {
    return Response.json(
      {
        id: `/app/${tenant.slug}`,
        name: `${tenant.name} — Cumvi`,
        short_name: tenant.name.slice(0, 14),
        description: tenant.tagline,
        start_url: slugParam ? `/app/${tenant.slug}` : "/",
        scope: "/",
        display: "standalone",
        background_color: tenant.theme.primary,
        theme_color: tenant.theme.primary,
        orientation: "portrait",
        icons: [
          {
            src: "/brand/cumvi-icon.png",
            sizes: "512x512",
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

  return Response.json(
    {
      id: "/",
      name: "Cumvi — Scan. Track. Paid Instantly.",
      short_name: "Cumvi",
      description:
        "Safe market dispatch, QR parcel tracking, and instant Pay-on-Delivery split.",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#12162A",
      theme_color: "#12162A",
      orientation: "portrait",
      icons: [
        {
          src: "/brand/cumvi-icon.png",
          sizes: "512x512",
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
