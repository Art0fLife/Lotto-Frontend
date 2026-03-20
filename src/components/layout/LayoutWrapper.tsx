"use client";

import { useSidebar } from "@/context/SidebarContext";
import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { clearAuthTokens, setStoredDeviceId, setStoredUserData } from "@/lib/api";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isAccessTokenExpired = (token: string) => {
    try {
      const parts = token.split(".");
      if (parts.length < 2) return true;
      const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      const exp = Number(payload?.exp);
      if (!Number.isFinite(exp)) return true;
      return exp <= Math.floor(Date.now() / 1000);
    } catch {
      return true;
    }
  };

  // Routes that require dashboard layout
  const protectedRoutes = ["/dashboard", "/settings", "/bets", "/bills"];
  const needsDashboardLayout = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // Public routes (no auth check)
  const publicRoutes = ["/", "/login", "/status"];
  const isPublicRoute = publicRoutes.includes(pathname);

  useEffect(() => {
    // Skip auth check for public routes
    if (isPublicRoute) {
      setIsAuthenticated(false);
      setIsLoading(false);
      return;
    }

    // Check authentication for protected routes
    if (needsDashboardLayout) {
      // sessionStorage is per-tab; try it first (supports multiple users on same device).
      // If empty, fall back to localStorage when "remember me" was checked (new-tab restore).
      let accessToken = sessionStorage.getItem("access_token");
      if (!accessToken && localStorage.getItem("remember_me") === "1") {
        const storedAccess = localStorage.getItem("access_token");
        if (storedAccess && !isAccessTokenExpired(storedAccess)) {
          const storedRefresh = localStorage.getItem("refresh_token");
          const storedUser = localStorage.getItem("user_data");
          const storedDeviceId = localStorage.getItem("device_id");
          sessionStorage.setItem("access_token", storedAccess);
          if (storedRefresh) sessionStorage.setItem("refresh_token", storedRefresh);
          if (storedUser) setStoredUserData(storedUser);
          if (storedDeviceId) setStoredDeviceId(storedDeviceId);
          accessToken = storedAccess;
        }
      }
      if (!accessToken || isAccessTokenExpired(accessToken)) {
        clearAuthTokens();
        router.replace("/login");
        return;
      }
      setIsAuthenticated(true);
    }
    
    setIsLoading(false);
  }, [pathname, router, isPublicRoute, needsDashboardLayout]);

  // Show loading state while checking authentication
  if (isLoading && needsDashboardLayout) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand-500 border-r-transparent"></div>
          <p className="mt-2 text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render dashboard layout if not authenticated and it's a protected route
  if (needsDashboardLayout && !isAuthenticated) {
    return null;
  }

  // For public routes, render children directly
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // For protected routes, render with dashboard layout
  if (needsDashboardLayout) {
    const mainContentMargin = isMobileOpen
      ? "ml-0"
      : isExpanded || isHovered
      ? "lg:ml-[290px]"
      : "lg:ml-[90px]";

    return (
      <div className="min-h-screen xl:flex">
        <AppSidebar />
        <Backdrop />
        <div
          className={`flex-1 transition-all duration-300 ease-in-out ${mainContentMargin}`}
        >
          <AppHeader />
          <div className="p-4 mx-auto max-w-7xl md:p-6">{children}</div>
        </div>
      </div>
    );
  }

  // Default: render children directly
  return <>{children}</>;
}
