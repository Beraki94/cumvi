import type { Metadata } from "next";
import { INITIAL_TENANTS, resolveTenantByHostOrSlug } from "@/lib/mock-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tenant = resolveTenantByHostOrSlug(INITIAL_TENANTS, slug);
  const title = tenant ? `${tenant.name} — Cumvi` : `${slug} — Cumvi`;

  return {
    title,
    description: tenant?.tagline ?? "Scan. Track. Paid Instantly.",
    manifest: `/app/${slug}/manifest.webmanifest`,
    appleWebApp: {
      capable: true,
      title: tenant?.name ?? slug,
      statusBarStyle: "black-translucent",
    },
  };
}

export default function TenantAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
