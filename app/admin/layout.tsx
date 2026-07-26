"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { isAdminLoggedIn } from "./auth";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const isLoginRoute = pathname === "/admin/login";
    const loggedIn = isAdminLoggedIn();

    if (!isLoginRoute && !loggedIn) {
      router.replace("/admin/login");
    }

    if (isLoginRoute && loggedIn) {
      router.replace("/admin");
    }
  }, [pathname, router]);

  return <>{children}</>;
}
