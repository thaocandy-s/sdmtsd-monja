import {
  Facebook,
  Globe,
  Instagram,
  Link as LinkIcon,
  MessageCircle,
  Music2,
  Twitter,
  Youtube,
} from "lucide-react";
import { useTranslations } from "next-intl";

interface SocialLink {
  id: string;
  label: string;
  url: string;
  icon: string;
}
const icons = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  line: MessageCircle,
  tiktok: Music2,
  youtube: Youtube,
  google: Globe,
  link: LinkIcon,
};

export function FooterSocial({ validSocialLinks }: { validSocialLinks: SocialLink[] }) {
  const tf = useTranslations("footer");
  if (!validSocialLinks.length) return null;
  return (
    <div>
      <h4 className="mb-3 font-semibold text-foreground md:mb-4">{tf("followUs")}</h4>
      <div className="flex flex-wrap gap-3 md:flex-col">
        {validSocialLinks.map((item) => {
          const Icon = icons[item.icon as keyof typeof icons] || LinkIcon;
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              className="flex items-center gap-2 text-sm text-foreground-secondary hover:text-gold-400"
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
