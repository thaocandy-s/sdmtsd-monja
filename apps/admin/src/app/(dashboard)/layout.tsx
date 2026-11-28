"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useIsFetching } from "@tanstack/react-query";
import { useAuthStore } from "@/shared/hooks/use-auth-store";
import { api } from "@/lib/api-client";
import { showSuccessToast, toastMessages } from "@/lib/toast";
import { AdminSidebar } from "@/shared/components/admin-sidebar";
import { AdminTopbar } from "@/shared/components/admin-topbar";
import { AdminLoading } from "@/shared/components/admin-loading";
import { useTranslations } from "next-intl";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showRouteLoading, setShowRouteLoading] = useState(true);
  const routeLoadingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const fetchingQueries = useIsFetching();
  const t = useTranslations("common");
  const { clearAuth } = useAuthStore();

  // One consistent, centered loading screen for every admin route. Query-level
  // skeletons remain responsible for pagination/filter changes inside a page.
  useEffect(() => {
    setShowRouteLoading(true);
  }, [pathname]);

  useEffect(() => {
    if (!showRouteLoading || fetchingQueries > 0) {
      if (routeLoadingTimer.current) clearTimeout(routeLoadingTimer.current);
      return;
    }

    // Give child queries one render/effect cycle to start before deciding the
    // route is ready. This avoids a flash on pages with async data.
    routeLoadingTimer.current = setTimeout(() => setShowRouteLoading(false), 120);

    return () => {
      if (routeLoadingTimer.current) clearTimeout(routeLoadingTimer.current);
    };
  }, [fetchingQueries, pathname, showRouteLoading]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      clearAuth();
      setShowLogoutConfirm(false);
      showSuccessToast(toastMessages.logoutSuccess);
      router.push("/login");
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex h-[100dvh] overflow-hidden">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={() => setShowLogoutConfirm(true)}
      />
      <div className="relative flex-1 flex flex-col min-w-0 min-h-0">
        <AdminTopbar
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={() => setShowLogoutConfirm(true)}
        />
        <main className="flex-1 min-h-0 overflow-y-auto p-4 pt-20 lg:p-8 lg:pt-8">{children}</main>
        {showRouteLoading && (
          <div className="absolute inset-0 z-40 bg-background/95 backdrop-blur-sm">
            <AdminLoading message="Preparing your workspace…" />
          </div>
        )}
      </div>

      {/* Custom Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-background-secondary border border-border rounded-lg p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-foreground mb-2">{t("confirmLogout")}</h3>
            <p className="text-sm text-foreground-secondary mb-6">{t("logoutMessage")}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                disabled={loggingOut}
                className="px-4 py-2 border border-border hover:bg-background-tertiary text-foreground rounded-lg font-medium transition-colors text-sm"
              >
                {t("cancel")}
              </button>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-red-500/50 text-white rounded-lg font-medium transition-colors text-sm"
              >
                {loggingOut ? t("loggingOut") : t("logout")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
