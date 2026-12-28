"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Cloud, Database, KeyRound, Lock } from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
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
  const [authMode, setAuthMode] = useState<"passcode" | "email">("passcode");
  const [adminEmail, setAdminEmail] = useState("owner@seenfor.eg");
  const [passcode, setPasscode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const savedPass = window.sessionStorage.getItem(
        ADMIN_PASSCODE_SESSION_KEY
      );
      if (savedPass) {
        setAuthenticated(true);
        await refreshAdminOrders(savedPass);
        setLoading(false);
        return;
      }

      if (supabaseLive) {
        const supabase = getSupabaseBrowserClient();
        const { data } = (await supabase?.auth.getSession()) || {
          data: { session: null },
        };
        if (data.session?.user) {
          setAuthenticated(true);
          setAdminEmail(data.session.user.email || "owner@seenfor.eg");
          await refreshAdminOrders();
        }
      }
      setLoading(false);
    }
    checkSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabaseLive]);

  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const clean = passcode.trim();
    if (!clean) return;

    if (supabaseLive) {
      const supabase = getSupabaseBrowserClient();
      const { data, error: rpcErr } = (await supabase?.rpc(
        "verify_seen_admin",
        { p_passcode: clean }
      )) || { data: false, error: null };

      if (rpcErr || !data) {
        setError("Invalid owner passcode. Default passcode is SEEN2026.");
        return;
      }
    }

    window.sessionStorage.setItem(ADMIN_PASSCODE_SESSION_KEY, clean);
    setAuthenticated(true);
    await refreshAdminOrders(clean);
  };

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authError) {
      setError(authError.message);
      return;
    }
    setAdminEmail(data.user?.email || email);
    setAuthenticated(true);
    await refreshAdminOrders();
  };

  const handleSignOut = async () => {
    window.sessionStorage.removeItem(ADMIN_PASSCODE_SESSION_KEY);
    if (supabaseLive) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.auth.signOut();
    }
    setAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050506] font-mono text-xs text-white/50">
        VERIFYING ADMIN SESSION...
      </div>
    );
  }

  if (authenticated) {
    return <>{children({ onSignOut: handleSignOut, adminEmail })}</>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050506] px-4 py-12">
      <div className="glass-card w-full max-w-md rounded-3xl p-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] text-white/50 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>

        <div className="mb-6 flex flex-col gap-2">
          <BrandLogo size="lg" />
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/45">
            ADMIN CONTROL CENTER · @seenfor.eg
          </p>
        </div>

        {/* Live Cloud Health */}
        <div className="mb-6 space-y-2 rounded-2xl border border-white/[0.08] bg-black/40 p-3.5 font-mono text-[11px]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-white/65">
              <Database className="h-3.5 w-3.5" /> Supabase Cloud DB
            </span>
            <span
              className={
                supabaseLive ? "text-emerald-400" : "text-amber-300"
              }
            >
              {supabaseLive ? "● Live Connected" : "Local Preview"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-white/65">
              <Cloud className="h-3.5 w-3.5" /> Cloud Image CDN
            </span>
            <span className="text-emerald-400">
              {cloudinaryLive
                ? "● Cloudinary Free CDN"
                : supabaseLive
                  ? "● Supabase WebP CDN"
                  : "Local WebP"}
            </span>
          </div>
        </div>

        {/* Auth Mode Switcher */}
        {supabaseLive && (
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-black/40 p-1 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => {
                setAuthMode("passcode");
                setError("");
              }}
              className={`rounded-lg py-2 font-bold transition ${
                authMode === "passcode"
                  ? "bg-white text-black"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Owner Passcode
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("email");
                setError("");
              }}
              className={`rounded-lg py-2 font-bold transition ${
                authMode === "email"
                  ? "bg-white text-black"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Supabase Email
            </button>
          </div>
        )}

        {authMode === "passcode" ? (
          <form onSubmit={handlePasscodeLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase text-white/60">
                Owner Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode (default: SEEN2026)"
                className="w-full rounded-xl border border-white/15 bg-black/60 px-4 py-3 font-mono text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-xs font-black uppercase tracking-widest text-black hover:bg-white/90"
            >
              <KeyRound className="h-4 w-4" />
              Unlock Admin Dashboard
            </button>
          </form>
        ) : (
          <form onSubmit={handleSupabaseLogin} className="space-y-4">
            <div>
              <label className="mb-1 block font-mono text-[11px] uppercase text-white/60">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@seenfor.eg"
                className="w-full rounded-xl border border-white/15 bg-black/60 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] uppercase text-white/60">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/60 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-xs font-black uppercase tracking-widest text-black hover:bg-white/90"
            >
              <Lock className="h-4 w-4" />
              Sign In to Admin
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
