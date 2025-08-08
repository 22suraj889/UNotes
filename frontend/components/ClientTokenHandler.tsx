"use client";

import { scheduleTokenRefresh } from "@/utils/token";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function ClientTokenHandler() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Only schedule token refresh if not on login page
    if (pathname !== "/login" && pathname !== "/register") {
      const refreshInterval = scheduleTokenRefresh();
      
      // Cleanup function to clear interval when component unmounts
      return () => {
        if (refreshInterval) {
          clearInterval(refreshInterval);
        }
      };
    }
  }, [pathname]);

  return null;
}
