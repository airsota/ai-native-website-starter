"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";

interface AuthMeResponse {
  authenticated: boolean;
  user: { id: string; email: string; role: string } | null;
  dev_admin_login_enabled?: boolean;
}

export function AdminAuthGuard({
  children,
}: {
  children: (adminEmail: string) => React.ReactNode;
}) {
  const [state, setState] = useState<"loading" | "denied" | "ok">("loading");
  const [email, setEmail] = useState("");
  const [devLoginEnabled, setDevLoginEnabled] = useState(false);

  function checkSession() {
    apiRequest<AuthMeResponse>("/api/auth/me")
      .then((res) => {
        setDevLoginEnabled(Boolean(res.dev_admin_login_enabled));
        if (res.authenticated && res.user?.role === "admin") {
          setEmail(res.user.email);
          setState("ok");
        } else {
          setState("denied");
        }
      })
      .catch(() => setState("denied"));
  }

  useEffect(() => {
    checkSession();
  }, []);

  async function handleGoogleLogin() {
    const res = await apiRequest<{ url: string }>("/api/auth/google/url");
    window.location.href = res.url;
  }

  async function handleDevAdminLogin() {
    await apiRequest("/api/auth/dev-admin-login", { method: "POST" });
    checkSession();
  }

  if (state === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-base text-slate-400">
        Verifying Admin RBAC session...
      </div>
    );
  }

  if (state === "denied") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
        <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-7 text-center">
          <h1 className="text-2xl font-bold">Admin Portal Access Restricted</h1>
          <p className="mt-2.5 text-base text-slate-400">
            Sign in with an authorized Google Admin account listed in ADMIN_EMAILS.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-500"
            >
              Sign in with Google
            </button>
            {devLoginEnabled && (
              <button
                type="button"
                onClick={handleDevAdminLogin}
                className="rounded-lg border border-emerald-600 bg-emerald-950/60 px-4 py-2.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-900"
              >
                Dev Admin Preview Login (APP_ENV=dev)
              </button>
            )}
            <Link
              href="/"
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children(email)}</>;
}
