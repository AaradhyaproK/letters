"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Heart,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TEMPLATES } from "@/lib/constants";
import {
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase";
import { TemplateId, WebsiteData } from "@/types/website";

interface AdminCoupon {
  code: string;
  discountType: "percent" | "flat";
  discountValue: number;
  minOrder?: number;
  maxUses?: number | null;
  redeemedCount: number;
  active: boolean;
  isDeveloper?: boolean;
  description?: string;
  label?: string;
}

export default function AdminDashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [challenge, setChallenge] = useState<{
    question: string;
    token: string;
  } | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null);

  const fetchLoginGuard = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/login-guard");
      const data = await res.json();
      if (data.challenge) {
        setChallenge(data.challenge);
        setChallengeAnswer("");
      }
      if (data.locked && data.retryAfterSeconds > 0) {
        setLockoutSeconds(data.retryAfterSeconds);
      } else {
        setLockoutSeconds(0);
      }
      if (typeof data.attemptsRemaining === "number") {
        setAttemptsRemaining(data.attemptsRemaining);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    if (authReady && !user) {
      fetchLoginGuard();
    }
  }, [authReady, user, fetchLoginGuard]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  // Data state
  const [websites, setWebsites] = useState<WebsiteData[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Coupon state
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [newCode, setNewCode] = useState("");
  const [newDiscountType, setNewDiscountType] = useState<"flat" | "percent">("flat");
  const [newDiscountValue, setNewDiscountValue] = useState("20");
  const [newMinOrder, setNewMinOrder] = useState("49");
  const [newMaxUses, setNewMaxUses] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Dashboard tabs & filters
  const [activeTab, setActiveTab] = useState<"orders" | "coupons">("orders");
  const [orderSearch, setOrderSearch] = useState("");
  const [templateFilter, setTemplateFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<
    "all" | "paid" | "free" | "coupon"
  >("all");
  const [orderSort, setOrderSort] = useState<
    "newest" | "views" | "amount_desc" | "amount_asc"
  >("newest");
  const [couponSearch, setCouponSearch] = useState("");
  const [couponStatusFilter, setCouponStatusFilter] = useState<
    "all" | "active" | "paused" | "developer"
  >("all");

  // Edit / Delete dialogs
  const editDialogRef = useRef<HTMLDialogElement | null>(null);
  const deleteDialogRef = useRef<HTMLDialogElement | null>(null);
  const [editingSite, setEditingSite] = useState<WebsiteData | null>(null);
  const [deletingSite, setDeletingSite] = useState<WebsiteData | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const auth = getFirebaseClientAuth();
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const fetchWebsites = useCallback(async (currentUser: User) => {
    setLoading(true);
    setApiError(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch("/api/admin/websites", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load orders.");
      }
      setWebsites(data.websites || []);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCoupons = useCallback(async (currentUser: User) => {
    setCouponsLoading(true);
    setCouponError(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch("/api/admin/coupons", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load coupons.");
      }
      setCoupons(data.coupons || []);
    } catch (err) {
      setCouponError(
        err instanceof Error ? err.message : "Failed to load coupons."
      );
    } finally {
      setCouponsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchWebsites(user);
      fetchCoupons(user);
    }
  }, [user, fetchWebsites, fetchCoupons]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCode.trim()) return;
    setCreatingCoupon(true);
    setCouponError(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: newCode.trim().toUpperCase(),
          discountType: newDiscountType,
          discountValue: Number(newDiscountValue) || 0,
          minOrder: Number(newMinOrder) || 0,
          maxUses: newMaxUses.trim() ? Number(newMaxUses) : null,
          description: newDescription.trim(),
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save coupon.");
      }
      setNewCode("");
      setNewMaxUses("");
      setNewDescription("");
      await fetchCoupons(user);
    } catch (err) {
      setCouponError(
        err instanceof Error ? err.message : "Failed to create coupon."
      );
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleToggleCoupon = async (coupon: AdminCoupon) => {
    if (!user) return;
    setCouponError(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          minOrder: coupon.minOrder || 0,
          maxUses: coupon.maxUses ?? null,
          active: !coupon.active,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update coupon.");
      }
      await fetchCoupons(user);
    } catch (err) {
      setCouponError(
        err instanceof Error ? err.message : "Failed to update coupon."
      );
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!user) return;
    setCouponError(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch(
        `/api/admin/coupons?code=${encodeURIComponent(code)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete coupon.");
      }
      await fetchCoupons(user);
    } catch (err) {
      setCouponError(
        err instanceof Error ? err.message : "Failed to delete coupon."
      );
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getFirebaseClientAuth();
    if (!auth) {
      setLoginError(
        "Firebase Client SDK is not configured in .env.local yet."
      );
      return;
    }
    if (lockoutSeconds > 0) {
      setLoginError(
        `Too many failed attempts. Please wait ${Math.ceil(
          lockoutSeconds / 60
        )} minute(s).`
      );
      return;
    }
    if (!challenge?.token || !challengeAnswer.trim()) {
      setLoginError("Please complete the security verification first.");
      return;
    }

    setLoggingIn(true);
    setLoginError(null);
    try {
      // 1. Server-side rate limit + human challenge verification
      const guardRes = await fetch("/api/admin/login-guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_attempt",
          email: email.trim(),
          challengeToken: challenge.token,
          challengeAnswer: challengeAnswer.trim(),
        }),
      });
      const guardData = await guardRes.json();
      if (!guardRes.ok || !guardData.allowed) {
        if (guardData.challenge) {
          setChallenge(guardData.challenge);
          setChallengeAnswer("");
        }
        if (guardData.retryAfterSeconds > 0) {
          setLockoutSeconds(guardData.retryAfterSeconds);
        }
        setLoginError(
          guardData.error || "Security verification failed. Please try again."
        );
        return;
      }

      // 2. Firebase Auth sign-in
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const token = await cred.user.getIdToken();

      // 3. Verify account is actually an admin & clear failure counters
      const successRes = await fetch("/api/admin/login-guard", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "record_success",
          email: email.trim(),
        }),
      });

      if (!successRes.ok) {
        await signOut(auth);
        await fetchLoginGuard();
        setLoginError("This account does not have admin privileges.");
        return;
      }

      setAttemptsRemaining(null);
      setLockoutSeconds(0);
    } catch {
      // Record failed attempt on server and refresh challenge
      try {
        const failRes = await fetch("/api/admin/login-guard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "record_failure",
            email: email.trim(),
          }),
        });
        const failData = await failRes.json();
        if (failData.challenge) {
          setChallenge(failData.challenge);
          setChallengeAnswer("");
        }
        if (failData.retryAfterSeconds > 0) {
          setLockoutSeconds(failData.retryAfterSeconds);
          setLoginError(
            `Too many failed attempts. Login locked for ${Math.ceil(
              failData.retryAfterSeconds / 60
            )} minute(s).`
          );
        } else {
          const rem =
            typeof failData.attemptsRemaining === "number"
              ? failData.attemptsRemaining
              : null;
          setAttemptsRemaining(rem);
          setLoginError(
            rem !== null
              ? `Invalid admin credentials. ${rem} attempt(s) remaining before temporary lockout.`
              : "Invalid admin credentials."
          );
        }
      } catch {
        setLoginError("Invalid admin credentials.");
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    const auth = getFirebaseClientAuth();
    if (auth) await signOut(auth);
    setWebsites([]);
  };

  const openEdit = (site: WebsiteData) => {
    setEditingSite({ ...site, names: { ...site.names } });
    editDialogRef.current?.showModal();
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !editingSite) return;
    setSaving(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch(
        `/api/admin/websites/${encodeURIComponent(editingSite.slug)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            names: editingSite.names,
            message: editingSite.message,
            template: editingSite.template,
            password: editingSite.password || null,
          }),
        }
      );
      if (!res.ok) throw new Error("Update failed");
      editDialogRef.current?.close();
      await fetchWebsites(user);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  const openDelete = (site: WebsiteData) => {
    setDeletingSite(site);
    deleteDialogRef.current?.showModal();
  };

  const handleConfirmDelete = async () => {
    if (!user || !deletingSite) return;
    setSaving(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch(
        `/api/admin/websites/${encodeURIComponent(deletingSite.slug)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Delete failed");
      deleteDialogRef.current?.close();
      setWebsites((prev) => prev.filter((w) => w.slug !== deletingSite.slug));
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  };

  const totalRevenue = websites.reduce((sum, w) => sum + (w.amount || 0), 0);
  const totalViews = websites.reduce((sum, w) => sum + (w.views || 0), 0);
  const totalRedemptions = coupons.reduce(
    (sum, c) => sum + (c.redeemedCount || 0),
    0
  );
  const activeCouponsCount = coupons.filter((c) => c.active).length;

  const filteredWebsites = websites
    .filter((site) => {
      if (templateFilter !== "all" && site.template !== templateFilter) {
        return false;
      }
      if (paymentFilter === "paid" && (site.amount || 0) <= 0) {
        return false;
      }
      if (paymentFilter === "free" && (site.amount || 0) > 0) {
        return false;
      }
      if (paymentFilter === "coupon" && !site.couponCode) {
        return false;
      }
      const q = orderSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        site.names.sender.toLowerCase().includes(q) ||
        site.names.partner.toLowerCase().includes(q) ||
        site.slug.toLowerCase().includes(q) ||
        (site.ownerEmail || "").toLowerCase().includes(q) ||
        (site.couponCode || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (orderSort === "views") return (b.views || 0) - (a.views || 0);
      if (orderSort === "amount_desc") return (b.amount || 0) - (a.amount || 0);
      if (orderSort === "amount_asc") return (a.amount || 0) - (b.amount || 0);
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });

  const filteredCoupons = coupons.filter((coupon) => {
    if (couponStatusFilter === "active" && !coupon.active) return false;
    if (couponStatusFilter === "paused" && coupon.active) return false;
    if (couponStatusFilter === "developer" && !coupon.isDeveloper) return false;
    const q = couponSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      coupon.code.toLowerCase().includes(q) ||
      (coupon.description || "").toLowerCase().includes(q)
    );
  });

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1800);
  };

  const hasActiveOrderFilters =
    Boolean(orderSearch.trim()) ||
    templateFilter !== "all" ||
    paymentFilter !== "all" ||
    orderSort !== "newest";

  return (
    <div className="min-h-screen bg-[#fff9fb]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {!authReady ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
          </div>
        ) : !user ? (
          /* Admin Login Form */
          <div className="mx-auto max-w-md rounded-3xl border border-rose-100 bg-white p-7 shadow-xl shadow-rose-500/5 sm:p-9">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-romantic text-white">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-center font-serif text-2xl font-bold text-rose-950">
              LoveLink Admin Login
            </h1>
            <p className="mt-1 text-center text-xs text-rose-950/65">
              Sign in with your Firebase Admin account to manage orders.
            </p>

            {!isFirebaseClientConfigured() && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Firebase environment variables are not configured in{" "}
                <code>.env.local</code>. See <code>FIREBASE_SETUP.md</code>.
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700"
              >
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1 block text-xs font-bold text-rose-950"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-rose-200 px-4 text-rose-950 outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1 block text-xs font-bold text-rose-950"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={lockoutSeconds > 0}
                  className="min-h-[48px] w-full rounded-xl border border-rose-200 px-4 text-rose-950 outline-none focus:border-rose-500 disabled:bg-stone-50"
                />
              </div>

              {/* Human Verification Challenge */}
              <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="admin-challenge"
                    className="flex items-center gap-1.5 text-xs font-bold text-rose-950"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Security Verification
                  </label>
                  <button
                    type="button"
                    onClick={fetchLoginGuard}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 hover:text-rose-950"
                  >
                    <RefreshCw className="h-3 w-3" />
                    New check
                  </button>
                </div>

                <div className="mt-2 flex items-center gap-2.5">
                  <div className="shrink-0 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 font-mono text-sm font-extrabold text-rose-950">
                    {challenge ? `${challenge.question} = ?` : "..."}
                  </div>
                  <input
                    id="admin-challenge"
                    type="text"
                    inputMode="numeric"
                    required
                    disabled={lockoutSeconds > 0}
                    value={challengeAnswer}
                    onChange={(e) => setChallengeAnswer(e.target.value)}
                    placeholder="Enter answer"
                    className="min-h-[42px] w-full rounded-xl border border-rose-200 bg-white px-3.5 text-sm font-semibold text-rose-950 outline-none focus:border-rose-500 disabled:bg-stone-50"
                  />
                </div>
                {attemptsRemaining !== null &&
                  attemptsRemaining > 0 &&
                  attemptsRemaining < 5 && (
                    <p className="mt-1.5 text-[11px] font-medium text-amber-700">
                      {attemptsRemaining} attempt(s) remaining before temporary lockout.
                    </p>
                  )}
              </div>

              {lockoutSeconds > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs font-bold text-amber-900">
                  Login temporarily locked. Try again in{" "}
                  {Math.floor(lockoutSeconds / 60)}:
                  {String(lockoutSeconds % 60).padStart(2, "0")}.
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn || lockoutSeconds > 0}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-bold text-white shadow-lg disabled:opacity-50"
              >
                {loggingIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Sign In to Dashboard"
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard */
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl font-bold text-rose-950">
                  Admin Dashboard
                </h1>
                <p className="text-xs text-rose-950/65">
                  Signed in as {user.email}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    fetchWebsites(user);
                    fetchCoupons(user);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-900 hover:bg-rose-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-rose-950 px-4 py-2 text-xs font-bold text-white hover:bg-rose-900"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {apiError && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {apiError}
              </div>
            )}

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-500">
                  Total Orders
                </p>
                <p className="mt-1 text-3xl font-extrabold text-rose-950">
                  {websites.length}
                </p>
                <p className="mt-1 text-[11px] text-rose-950/55">
                  {websites.filter((w) => (w.amount || 0) === 0).length} free •{" "}
                  {websites.filter((w) => Boolean(w.couponCode)).length} with coupon
                </p>
              </div>
              <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  Total Revenue
                </p>
                <p className="mt-1 text-3xl font-extrabold text-rose-950">
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-[11px] text-rose-950/55">
                  Net collected after discounts
                </p>
              </div>
              <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-purple-600">
                  Total Views
                </p>
                <p className="mt-1 text-3xl font-extrabold text-rose-950">
                  {totalViews.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-[11px] text-rose-950/55">
                  Across all live keepsake pages
                </p>
              </div>
              <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Coupon Redemptions
                </p>
                <p className="mt-1 text-3xl font-extrabold text-rose-950">
                  {totalRedemptions}
                </p>
                <p className="mt-1 text-[11px] text-rose-950/55">
                  {activeCouponsCount} active of {coupons.length} coupons
                </p>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-100 pb-3">
              <div className="inline-flex rounded-2xl border border-rose-100 bg-white p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    activeTab === "orders"
                      ? "bg-rose-950 text-white shadow-xs"
                      : "text-rose-950/70 hover:bg-rose-50 hover:text-rose-950"
                  }`}
                >
                  <Heart className="h-3.5 w-3.5" />
                  Orders &amp; Sites
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      activeTab === "orders"
                        ? "bg-white/20 text-white"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {websites.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("coupons")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    activeTab === "coupons"
                      ? "bg-rose-950 text-white shadow-xs"
                      : "text-rose-950/70 hover:bg-rose-50 hover:text-rose-950"
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" />
                  Coupons &amp; Redemptions
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      activeTab === "coupons"
                        ? "bg-white/20 text-white"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {coupons.length}
                  </span>
                </button>
              </div>
            </div>

            {activeTab === "coupons" && (
              <section className="space-y-6">
                {/* Create New Coupon Card */}
                <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-lg font-bold text-rose-950">
                        <Sparkles className="h-5 w-5 text-rose-500" />
                        Create a New Coupon Code
                      </h2>
                      <p className="mt-0.5 text-xs text-rose-950/60">
                        Create flat ₹ discounts, percentage discounts, or 100% free promo codes.
                      </p>
                    </div>

                    {/* Quick Presets */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-rose-950/50">
                        Quick fill:
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNewCode("SAVE20");
                          setNewDiscountType("flat");
                          setNewDiscountValue("20");
                          setNewMinOrder("49");
                        }}
                        className="rounded-full border border-rose-200 bg-rose-50/70 px-3 py-1 text-[11px] font-bold text-rose-800 hover:bg-rose-100"
                      >
                        ₹20 OFF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNewCode("FEST25");
                          setNewDiscountType("percent");
                          setNewDiscountValue("25");
                          setNewMinOrder("49");
                        }}
                        className="rounded-full border border-rose-200 bg-rose-50/70 px-3 py-1 text-[11px] font-bold text-rose-800 hover:bg-rose-100"
                      >
                        25% OFF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNewCode("VIPFREE");
                          setNewDiscountType("percent");
                          setNewDiscountValue("100");
                          setNewMinOrder("0");
                        }}
                        className="rounded-full border border-purple-200 bg-purple-50/70 px-3 py-1 text-[11px] font-bold text-purple-800 hover:bg-purple-100"
                      >
                        100% Free
                      </button>
                    </div>
                  </div>

                  {couponError && (
                    <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      {couponError}
                    </p>
                  )}

                  <form
                    onSubmit={handleCreateCoupon}
                    className="mt-5 grid gap-4 rounded-2xl border border-rose-100 bg-rose-50/35 p-4 sm:grid-cols-2 lg:grid-cols-5"
                  >
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-rose-950/65">
                        Coupon Code *
                      </label>
                      <input
                        type="text"
                        required
                        value={newCode}
                        onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                        placeholder="e.g. FEST25"
                        className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-bold uppercase tracking-wider text-rose-950 placeholder:normal-case placeholder:font-normal focus:border-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-rose-950/65">
                        Discount Type
                      </label>
                      <select
                        value={newDiscountType}
                        onChange={(e) =>
                          setNewDiscountType(e.target.value as "flat" | "percent")
                        }
                        className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-950 focus:border-rose-400 focus:outline-none"
                      >
                        <option value="flat">₹ Flat Amount Off</option>
                        <option value="percent">% Percentage Off</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-rose-950/65">
                        {newDiscountType === "percent" ? "Percent (%)" : "Amount (₹)"} *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={newDiscountType === "percent" ? 100 : undefined}
                        required
                        value={newDiscountValue}
                        onChange={(e) => setNewDiscountValue(e.target.value)}
                        placeholder="20"
                        className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-950 focus:border-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-rose-950/65">
                        Min Order (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={newMinOrder}
                        onChange={(e) => setNewMinOrder(e.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-950 focus:border-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-rose-950/65">
                        Max Uses (Optional)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={newMaxUses}
                        onChange={(e) => setNewMaxUses(e.target.value)}
                        placeholder="Unlimited"
                        className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-950 placeholder:font-normal focus:border-rose-400 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-4">
                      <input
                        type="text"
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="Optional note (e.g. Diwali special offer for Instagram followers)"
                        className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-xs text-rose-950 placeholder:text-rose-400 focus:border-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <button
                        type="submit"
                        disabled={creatingCoupon || !newCode.trim()}
                        className="inline-flex h-full min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-romantic px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-900/15 transition hover:scale-[1.01] disabled:opacity-50"
                      >
                        {creatingCoupon ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Plus className="h-4 w-4" />
                            Create Coupon
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Existing Coupons + Filters */}
                <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-xs">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-400" />
                      <input
                        type="text"
                        value={couponSearch}
                        onChange={(e) => setCouponSearch(e.target.value)}
                        placeholder="Search coupon code..."
                        className="w-full rounded-xl border border-rose-200 bg-rose-50/30 py-2 pl-9 pr-8 text-xs font-medium text-rose-950 focus:border-rose-400 focus:outline-none"
                      />
                      {couponSearch && (
                        <button
                          type="button"
                          onClick={() => setCouponSearch("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-rose-400 hover:text-rose-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(["all", "active", "paused", "developer"] as const).map(
                        (status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setCouponStatusFilter(status)}
                            className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize transition ${
                              couponStatusFilter === status
                                ? "bg-rose-950 text-white"
                                : "border border-rose-200 bg-white text-rose-900 hover:bg-rose-50"
                            }`}
                          >
                            {status}
                          </button>
                        )
                      )}
                      {couponsLoading && (
                        <Loader2 className="ml-1 h-4 w-4 animate-spin text-rose-500" />
                      )}
                    </div>
                  </div>

                  {filteredCoupons.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-dashed border-rose-200 p-8 text-center text-xs text-rose-950/60">
                      No coupons match your filter.
                    </div>
                  ) : (
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredCoupons.map((coupon) => {
                        const usagePercent = coupon.maxUses
                          ? Math.min(
                              100,
                              Math.round(
                                ((coupon.redeemedCount || 0) / coupon.maxUses) * 100
                              )
                            )
                          : null;

                        return (
                          <div
                            key={coupon.code}
                            className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50/20 p-4 transition hover:border-rose-200 hover:bg-white"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-base font-extrabold tracking-wider text-rose-950">
                                    {coupon.code}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCoupon(coupon.code)}
                                    title="Copy coupon code"
                                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-50"
                                  >
                                    {copiedCode === coupon.code ? (
                                      <>
                                        <Check className="h-3 w-3 text-emerald-600" />
                                        Copied
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3 w-3" />
                                        Copy
                                      </>
                                    )}
                                  </button>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  {coupon.isDeveloper && (
                                    <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700">
                                      DEV ₹0
                                    </span>
                                  )}
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                      coupon.active
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-stone-200 text-stone-600"
                                    }`}
                                  >
                                    {coupon.active ? "Active" : "Paused"}
                                  </span>
                                </div>
                              </div>

                              <p className="mt-2 text-xs font-bold text-rose-700">
                                {coupon.label ||
                                  (coupon.discountType === "percent"
                                    ? `${coupon.discountValue}% OFF`
                                    : `₹${coupon.discountValue} OFF`)}
                                {coupon.minOrder
                                  ? ` • Min ₹${coupon.minOrder}`
                                  : " • No minimum"}
                              </p>

                              {coupon.description && (
                                <p className="mt-1 text-[11px] text-rose-950/60">
                                  {coupon.description}
                                </p>
                              )}

                              <div className="mt-3">
                                <div className="flex items-center justify-between text-xs text-rose-950/75">
                                  <span>Redemptions</span>
                                  <span className="font-bold text-rose-950">
                                    {coupon.redeemedCount}
                                    {coupon.maxUses
                                      ? ` / ${coupon.maxUses}`
                                      : " times"}
                                  </span>
                                </div>
                                {usagePercent !== null && (
                                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-rose-100">
                                    <div
                                      className="h-full rounded-full bg-rose-600"
                                      style={{ width: `${usagePercent}%` }}
                                    />
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 border-t border-rose-100 pt-2.5">
                              <button
                                type="button"
                                onClick={() => handleToggleCoupon(coupon)}
                                className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-[11px] font-bold text-rose-900 hover:bg-rose-50"
                              >
                                {coupon.active ? "Pause" : "Activate"}
                              </button>
                              {!coupon.isDeveloper && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCoupon(coupon.code)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Orders List */}
            {activeTab === "orders" && (
              <section className="space-y-4">
                {/* Search & Filter Toolbar */}
                <div className="rounded-3xl border border-rose-100 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-400" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search by name, slug, email, or coupon code..."
                        className="w-full rounded-xl border border-rose-200 bg-rose-50/30 py-2.5 pl-10 pr-9 text-sm text-rose-950 placeholder:text-rose-400 focus:border-rose-400 focus:outline-none"
                      />
                      {orderSearch && (
                        <button
                          type="button"
                          onClick={() => setOrderSearch("")}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-rose-400 hover:text-rose-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/30 px-3 py-2 text-xs font-semibold text-rose-950">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-rose-500" />
                        <span>Sort:</span>
                        <select
                          value={orderSort}
                          onChange={(e) =>
                            setOrderSort(
                              e.target.value as
                                | "newest"
                                | "views"
                                | "amount_desc"
                                | "amount_asc"
                            )
                          }
                          className="bg-transparent font-bold text-rose-950 focus:outline-none"
                        >
                          <option value="newest">Newest First</option>
                          <option value="views">Most Viewed</option>
                          <option value="amount_desc">Highest Amount</option>
                          <option value="amount_asc">Lowest Amount</option>
                        </select>
                      </div>

                      {hasActiveOrderFilters && (
                        <button
                          type="button"
                          onClick={() => {
                            setOrderSearch("");
                            setTemplateFilter("all");
                            setPaymentFilter("all");
                            setOrderSort("newest");
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Filter Pills */}
                  <div className="mt-4 flex flex-col gap-2.5 border-t border-rose-100 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTemplateFilter("all")}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                          templateFilter === "all"
                            ? "bg-rose-950 text-white"
                            : "border border-rose-200 bg-white text-rose-900 hover:bg-rose-50"
                        }`}
                      >
                        All Templates
                      </button>
                      {TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setTemplateFilter(tpl.id)}
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize transition ${
                            templateFilter === tpl.id
                              ? "bg-rose-950 text-white"
                              : "border border-rose-200 bg-white text-rose-900 hover:bg-rose-50"
                          }`}
                        >
                          {tpl.id}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: "all", label: "All Payments" },
                          { id: "paid", label: "Paid (₹)" },
                          { id: "free", label: "Free (₹0)" },
                          { id: "coupon", label: "Coupon Used" },
                        ] as const
                      ).map((pf) => (
                        <button
                          key={pf.id}
                          type="button"
                          onClick={() => setPaymentFilter(pf.id)}
                          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                            paymentFilter === pf.id
                              ? "bg-emerald-700 text-white"
                              : "border border-emerald-200 bg-emerald-50/50 text-emerald-800 hover:bg-emerald-100"
                          }`}
                        >
                          {pf.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between px-1 text-xs font-semibold text-rose-950/60">
                  <span>
                    Showing {filteredWebsites.length} of {websites.length} orders
                  </span>
                </div>

                {loading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-7 w-7 animate-spin text-rose-500" />
                  </div>
                ) : filteredWebsites.length === 0 ? (
                  <div className="rounded-3xl border border-rose-100 bg-white p-10 text-center text-sm text-rose-950/65">
                    {websites.length === 0
                      ? "No websites created yet."
                      : "No orders match your current search or filters."}
                  </div>
                ) : (
                  <div className="grid gap-3.5">
                    {filteredWebsites.map((site) => (
                      <article
                        key={site.slug}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-100 bg-white p-5 shadow-sm transition hover:border-rose-200 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-4">
                          {site.photos[0] ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={site.photos[0]}
                              alt={site.names.partner}
                              className="h-16 w-16 shrink-0 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-500">
                              <Heart className="h-6 w-6" />
                            </div>
                          )}

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="font-serif text-lg font-bold text-rose-950">
                                {site.names.sender} ♥ {site.names.partner}
                              </h2>
                              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-rose-700">
                                {site.template}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                  (site.amount || 0) === 0
                                    ? "bg-purple-100 text-purple-700"
                                    : "bg-emerald-100 text-emerald-700"
                                }`}
                              >
                                {(site.amount || 0) === 0
                                  ? "FREE • ₹0"
                                  : `${site.paymentStatus} • ₹${site.amount}`}
                              </span>
                              {site.couponCode && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                  <Tag className="h-3 w-3" />
                                  {site.couponCode}
                                  {site.discountAmount
                                    ? ` (−₹${site.discountAmount})`
                                    : ""}
                                </span>
                              )}
                            </div>

                            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-rose-950/65">
                              <span>
                                Slug: <code>/s/{site.slug}</code>
                              </span>
                              <span>•</span>
                              <span>{site.photos.length} photos</span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <Eye className="h-3 w-3" /> {site.views} views
                              </span>
                              {site.ownerEmail && (
                                <>
                                  <span>•</span>
                                  <span>{site.ownerEmail}</span>
                                </>
                              )}
                              {site.createdAt && (
                                <>
                                  <span>•</span>
                                  <span>
                                    {new Date(site.createdAt).toLocaleDateString(
                                      "en-IN",
                                      {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      }
                                    )}
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/s/${site.slug}`}
                            target="_blank"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Open
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEdit(site)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-bold text-purple-800 hover:bg-purple-100"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => openDelete(site)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      {/* Edit Website Dialog */}
      <dialog
        ref={editDialogRef}
        aria-labelledby="edit-dialog-title"
        className="w-full max-w-lg rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl"
      >
        {editingSite && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <h1
              id="edit-dialog-title"
              className="font-serif text-2xl font-bold text-rose-950"
            >
              Edit /s/{editingSite.slug}
            </h1>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-sender"
                  className="mb-1 block text-xs font-bold text-rose-950"
                >
                  Sender Name
                </label>
                <input
                  id="edit-sender"
                  type="text"
                  required
                  value={editingSite.names.sender}
                  onChange={(e) =>
                    setEditingSite({
                      ...editingSite,
                      names: { ...editingSite.names, sender: e.target.value },
                    })
                  }
                  className="min-h-[44px] w-full rounded-xl border border-rose-200 px-3 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-partner"
                  className="mb-1 block text-xs font-bold text-rose-950"
                >
                  Partner Name
                </label>
                <input
                  id="edit-partner"
                  type="text"
                  required
                  value={editingSite.names.partner}
                  onChange={(e) =>
                    setEditingSite({
                      ...editingSite,
                      names: { ...editingSite.names, partner: e.target.value },
                    })
                  }
                  className="min-h-[44px] w-full rounded-xl border border-rose-200 px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-template"
                className="mb-1 block text-xs font-bold text-rose-950"
              >
                Template
              </label>
              <select
                id="edit-template"
                value={editingSite.template}
                onChange={(e) =>
                  setEditingSite({
                    ...editingSite,
                    template: e.target.value as TemplateId,
                  })
                }
                className="min-h-[44px] w-full rounded-xl border border-rose-200 px-3 text-sm"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-message"
                className="mb-1 block text-xs font-bold text-rose-950"
              >
                Love Message
              </label>
              <textarea
                id="edit-message"
                rows={4}
                required
                value={editingSite.message}
                onChange={(e) =>
                  setEditingSite({ ...editingSite, message: e.target.value })
                }
                className="w-full rounded-xl border border-rose-200 p-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="edit-password"
                className="mb-1 block text-xs font-bold text-rose-950"
              >
                Password Lock (optional)
              </label>
              <input
                id="edit-password"
                type="text"
                value={editingSite.password || ""}
                onChange={(e) =>
                  setEditingSite({
                    ...editingSite,
                    password: e.target.value || null,
                  })
                }
                placeholder="Leave blank to unlock"
                className="min-h-[44px] w-full rounded-xl border border-rose-200 px-3 text-sm"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => editDialogRef.current?.close()}
                className="min-h-[44px] rounded-full border border-rose-200 px-5 text-sm font-semibold text-rose-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] rounded-full bg-gradient-romantic px-6 text-sm font-bold text-white"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </dialog>

      {/* Delete Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-dialog-title"
        className="w-full max-w-sm rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl"
      >
        <h1
          id="delete-dialog-title"
          className="font-serif text-xl font-bold text-rose-950"
        >
          Delete this website?
        </h1>
        <p className="mt-2 text-sm text-rose-950/75">
          This will permanently delete{" "}
          <strong>/s/{deletingSite?.slug}</strong>. This action cannot be
          undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => deleteDialogRef.current?.close()}
            className="min-h-[44px] rounded-full border border-rose-200 px-5 text-sm font-semibold text-rose-900"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleConfirmDelete}
            className="min-h-[44px] rounded-full bg-red-600 px-5 text-sm font-bold text-white hover:bg-red-700"
          >
            {saving ? "Deleting..." : "Delete"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
