"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "../context/AuthContext";

// Wraps protected pages: redirects to /login when not authenticated.
export default function AuthGuard({ children }) {
  const { user, mainLoading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!mainLoading && !user) {
      router.replace("/login");
    }
  }, [mainLoading, user, router]);

  if (mainLoading || !user) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  return children;
}
