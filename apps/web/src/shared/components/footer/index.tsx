import { FooterLogo } from "./FooterLogo";
import { FooterLinks } from "./FooterLinks";
import { FooterSocial } from "./FooterSocial";
import { FooterCopyright } from "./FooterCopyright";

interface FooterProps {
  initialInfo?: {
    logoUrl?: string | null;
    socialLinks?: unknown;
    foreignMenuImages?: string[];
  };
}

export function Footer({ initialInfo }: FooterProps) {
  // Server-provided restaurant info (no client fetch fallback)
  const rawSocialLinks = initialInfo?.socialLinks;
  const logoUrl = initialInfo?.logoUrl || "/images/logo.png";

  const validSocialLinks = (
    Array.isArray(rawSocialLinks)
      ? rawSocialLinks
          .filter((item): item is { id?: string; label: string; url: string; icon?: string } =>
            Boolean(item && typeof item.label === "string" && typeof item.url === "string")
          )
          .map((item) => ({
            id: item.id || item.label,
            label: item.label,
            url: item.url,
            icon: item.icon || "link",
          }))
      : Object.entries((rawSocialLinks || {}) as Record<string, string>).map(([icon, url]) => ({
          id: icon,
          label: icon,
          url,
          icon,
        }))
  )
    .filter((item) => item.url.trim().length > 0)
    .map((item) => ({
      ...item,
      url: /^https?:\/\//i.test(item.url) ? item.url : `https://${item.url.replace(/^\/+/, "")}`,
    }));

  return (
    <footer className="bg-background-secondary border-t border-border py-8 px-4 md:py-12">
      <div
        className={`max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 ${
          validSocialLinks.length > 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"
        } gap-x-8 gap-y-6 md:gap-8`}
      >
        <FooterLogo logoUrl={logoUrl} />
        <FooterLinks
          foreignMenuImages={initialInfo?.foreignMenuImages || []}
          logoUrl={initialInfo?.logoUrl}
        />
        <FooterSocial validSocialLinks={validSocialLinks} />
      </div>
      <FooterCopyright />
    </footer>
  );
}
