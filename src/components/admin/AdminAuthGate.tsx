"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Cloud, Database, Eye, EyeOff, Lock } from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  fetchServerMediaStatus,
  isCloudinaryConfigured,
  type ServerMediaProvider,
} from "@/lib/cloudinary";
import { BrandLogo } from "@/components/store/BrandLogo";
import { ADMIN_PASSCODE_SESSION_KEY, useStore } from "@/context/StoreContext";

interface AdminAuthGateProps {
  children: (props: {
    onSignOut: () => void;
    adminEmail: string;
  }) => React.ReactNode;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const { settings, refreshAdminOrders } = useStore();
  const supabaseLive = isSupabaseConfigured();
  const cloudinaryLive = isCloudinaryConfigured({
    cloudName: settings.cloudinary_cloud_name,
    uploadPreset: settings.cloudinary_upload_preset,
  });

  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [serverCdn, setServerCdn] = useState<ServerMediaProvider>("none");

  useEffect(() => {
    let active = true;
    fetchServerMediaStatus().then((status) => {
      if (active) setServerCdn(status.provider);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    async function checkSession() {
      // Clear any legacy sessionStorage passcode
      try {
        window.sessionStorage.removeItem(ADMIN_PASSCODE_SESSION_KEY);
      } catch {
        // ignore
      }

      if (supabaseLive) {
        const supabase = getSupabaseBrowserClient();
        const { data } = (await supabase?.auth.getSession()) || {
          data: { session: null },
        };
        if (data.session?.user) {
          const { data: isAdmin } = (await supabase?.rpc(
            "verify_seen_admin"
          )) || { data: false };
          if (isAdmin) {
            setAuthenticated(true);
            setAdminEmail(data.session.user.email || "");
            await refreshAdminOrders();
          } else {
            await supabase?.auth.signOut();
          }
        }
      }
      setLoading(false);
    }
    checkSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabaseLive]);

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication service is unavailable.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword(
        {
          email: email.trim(),
          password,
        }
      );
      if (authError || !data.session) {
        setError("Invalid email or password.");
        return;
      }

      const { data: isAdmin, error: verifyErr } =
        await supabase.rpc("verify_seen_admin");

      if (verifyErr || !isAdmin) {
        await supabase.auth.signOut();
        setError("Access denied. Unauthorized account.");
        return;
      }

      setAdminEmail(data.user?.email || email.trim());
      setAuthenticated(true);
      setPassword("");
      await refreshAdminOrders();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      window.sessionStorage.removeItem(ADMIN_PASSCODE_SESSION_KEY);
    } catch {
      // ignore
    }
    if (supabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.auth.signOut();
    }
    setAuthenticated(false);
    setAdminEmail("");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507] font-mono text-xs uppercase tracking-[0.2em] text-white/50">
        Verifying Credentials...
      </div>
    );
  }

  if (authenticated) {
    return <>{children({ onSignOut: handleSignOut, adminEmail })}</>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050507] px-4 py-12">
      <div className="glass-card w-full max-w-md rounded-2xl border border-white/[0.1] p-8 shadow-2xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 font-mono text-xs text-white/50 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>

        <div className="mb-6 flex flex-col gap-2">
          <BrandLogo size="lg" />
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/45">
            PRIVATE ACCESS · AUTHORIZED PERSONNEL ONLY
          </p>
        </div>

        {/* Live Cloud Health */}
        <div className="mb-6 space-y-2 rounded-xl border border-white/[0.08] bg-black/40 p-3.5 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-white/65">
              <Database className="h-3.5 w-3.5" /> Supabase Auth &amp; DB
            </span>
            <span
              className={supabaseLive ? "text-emerald-400" : "text-amber-300"}
            >
              {supabaseLive ? "● Connected" : "Offline"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-white/65">
              <Cloud className="h-3.5 w-3.5" /> Media CDN
            </span>
            <span className="text-emerald-400">
              {serverCdn === "cloudflare-r2"
                ? "● Cloudflare R2 CDN"
                : cloudinaryLive
                  ? "● Cloudinary CDN"
                  : serverCdn === "vercel-blob"
                    ? "● Vercel Blob + Supabase CDN"
                    : "● Supabase WebP CDN"}
            </span>
          </div>
        </div>

        <form onSubmit={handleSupabaseLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-white/65">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter authorized email"
              className="w-full rounded-xl border border-white/15 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-white/65">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-white/15 bg-black/60 py-3 pe-11 ps-4 text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-white/45 transition hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-black transition hover:bg-white/90 disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {submitting ? "Verifying..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
