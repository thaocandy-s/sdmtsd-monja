import Link from "next/link";
import { cn } from "@resto-hub/ui";

interface SectionLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export function SectionLink({ href, children, className }: SectionLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-full border border-gold-500 px-6 py-3 text-center font-semibold text-gold-400 transition-colors hover:bg-gold-500 hover:text-background",
        className
      )}
    >
      {children}
      <span aria-hidden="true" className="ml-2">
        &rarr;
      </span>
    </Link>
  );
}
