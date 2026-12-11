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
  ExternalLink,
  Eye,
  Heart,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TEMPLATES } from "@/lib/constants";
import {
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase";
import { TemplateId, WebsiteData } from "@/types/website";

export default function AdminDashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Data state
  const [websites, setWebsites] = useState<WebsiteData[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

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

  useEffect(() => {
    if (user) {
      fetchWebsites(user);
    }
  }, [user, fetchWebsites]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getFirebaseClientAuth();
    if (!auth) {
      setLoginError(
        "Firebase Client SDK is not configured in .env.local yet."
      );
      return;
    }
    setLoggingIn(true);
    setLoginError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Invalid admin credentials."
      );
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
                  className="min-h-[48px] w-full rounded-xl border border-rose-200 px-4 text-rose-950 outline-none focus:border-rose-500"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-bold text-white shadow-lg"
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
                  onClick={() => fetchWebsites(user)}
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
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-500">
                  Total Orders
                </p>
                <p className="mt-1 text-3xl font-extrabold text-rose-950">
                  {websites.length}
                </p>
              </div>
              <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  Total Revenue
                </p>
                <p className="mt-1 text-3xl font-extrabold text-rose-950">
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-purple-600">
                  Total Views
                </p>
                <p className="mt-1 text-3xl font-extrabold text-rose-950">
                  {totalViews.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {/* Orders List */}
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-7 w-7 animate-spin text-rose-500" />
              </div>
            ) : websites.length === 0 ? (
              <div className="rounded-3xl border border-rose-100 bg-white p-10 text-center text-sm text-rose-950/65">
                No websites created yet.
              </div>
            ) : (
              <div className="grid gap-4">
                {websites.map((site) => (
                  <article
                    key={site.slug}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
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
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-700">
                            {site.paymentStatus} • ₹{site.amount}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-rose-950/65">
                          Slug: <code>/s/{site.slug}</code> •{" "}
                          {site.photos.length} photos •{" "}
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Eye className="h-3 w-3" /> {site.views} views
                          </span>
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
