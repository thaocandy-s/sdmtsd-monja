"use client";

import { useAuthStore } from "@/shared/hooks/use-auth-store";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@resto-hub/ui";
import { User, LogOut, Menu, Languages } from "lucide-react";
import Link from "next/link";
import { useLocale, useSetLocale, useTranslations } from "next-intl";

interface AdminTopbarProps {
  onMenuClick: () => void;
  onLogout: () => void;
}

export function AdminTopbar({ onMenuClick, onLogout }: AdminTopbarProps) {
  const { user } = useAuthStore();
  const locale = useLocale();
  const setLocale = useSetLocale();
  const t = useTranslations("common");

  return (
    <header className="fixed inset-x-0 top-0 z-30 h-16 shrink-0 border-b border-border bg-background-secondary flex items-center justify-between px-4 md:px-6 lg:sticky lg:inset-x-auto lg:top-0">
      <button
        onClick={onMenuClick}
        className="p-2 -ml-2 rounded-md hover:bg-background-tertiary text-foreground-secondary lg:hidden"
        title="Open Sidebar"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-4 ml-auto">
        <div className="flex items-center gap-2 text-foreground-secondary">
          <Languages className="h-4 w-4" aria-hidden="true" />
          <Select value={locale} onValueChange={(value) => setLocale(value as "ja" | "en")}>
            <SelectTrigger
              aria-label={t("language")}
              className="h-9 min-w-28 rounded-md bg-background px-2"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" side="bottom" sideOffset={4}>
              <SelectItem value="ja">日本語</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {/* <button className="relative p-2 rounded-md hover:bg-background-tertiary transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-gold-500 rounded-full" />
        </button> */}

        <Link
          href="/settings"
          className="flex items-center gap-3 hover:bg-background-tertiary px-2 py-1.5 rounded-md transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-gold-500/20 flex items-center justify-center">
            <User className="w-4 h-4 text-gold-400" />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-medium text-foreground">
              {user?.username || `${user?.firstName} ${user?.lastName}`}
            </p>
            <p className="text-xs text-foreground-secondary">{user?.roleLabel}</p>
          </div>
        </Link>

        <button
          onClick={onLogout}
          className="p-2 rounded-md hover:bg-background-tertiary transition-colors text-foreground-secondary hover:text-foreground"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
