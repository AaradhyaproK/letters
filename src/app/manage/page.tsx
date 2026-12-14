"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Eye,
  Heart,
  Loader2,
  Mail,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface ManagedSite {
  slug: string;
  template: string;
  names: { sender: string; partner: string };
  photosCount: number;
  createdAt: string;
  views: number;
  editToken: string;
}

async function safeJson(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `Server returned an unexpected response (${res.status}). Please try again.`
    );
  }
}

export default function ManageWebsitePage() {
  const [email, setEmail] = useState("");
  const [slugFilter, setSlugFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sites, setSites] = useState<ManagedSite[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const deleteDialogRef = useRef<HTMLDialogElement | null>(null);
  const [deletingSite, setDeletingSite] = useState<ManagedSite | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/websites/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          slug: slugFilter.trim(),
        }),
      });
      const data = await safeJson(res);
      if (!res.ok) {
        setSites([]);
        throw new Error(data.error || "Could not find websites.");
      }
      setSites(data.websites || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lookup failed.");
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingSite) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/websites/${encodeURIComponent(deletingSite.slug)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ editToken: deletingSite.editToken }),
        }
      );
      const data = await safeJson(res);
      if (!res.ok) {
        throw new Error(data.error || "Delete failed.");
      }
      setSites((prev) => prev.filter((s) => s.slug !== deletingSite.slug));
      setStatusMsg(
        `Permanently deleted /s/${deletingSite.slug}${
          data.deletedImages
            ? ` and ${data.deletedImages} image(s) from Cloudinary.`
            : "."
        }`
      );
      deleteDialogRef.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
      deleteDialogRef.current?.close();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-xl shadow-[#4E1818]/5 sm:p-9">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4E1818]/10 px-3.5 py-1 text-xs font-bold text-[#7A1830]">
              <Mail className="h-3.5 w-3.5" />
              Manage Your LoveLink
            </span>
            <h1 className="mt-3 font-serif text-3xl font-bold text-[#2A1118]">
              Edit or Permanently Delete Your Site
            </h1>
            <p className="mt-2 text-sm text-[#2A1118]/70">
              Enter the email address you used while creating your template to
              edit details or permanently delete the page and all uploaded
              photos.
            </p>
          </div>

          <form onSubmit={handleLookup} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="manage-email"
                className="mb-1.5 block text-sm font-semibold text-rose-950"
              >
                Your Email ID <span className="text-rose-500">*</span>
              </label>
              <input
                id="manage-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="manage-slug"
                className="mb-1.5 block text-sm font-semibold text-rose-950"
              >
                Specific Link or Slug (Optional)
              </label>
              <input
                id="manage-slug"
                type="text"
                value={slugFilter}
                onChange={(e) => setSlugFilter(e.target.value)}
                placeholder="e.g. priya-8x2k or leave blank to find all"
                className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Finding Your Sites...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Find My LoveLink
                </>
              )}
            </button>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {statusMsg && (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
            >
              {statusMsg}
            </div>
          )}

          {sites.length > 0 && (
            <div className="mt-8 space-y-4">
              <h2 className="font-serif text-xl font-bold text-rose-950">
                Your Websites ({sites.length})
              </h2>
              {sites.map((site) => (
                <article
                  key={site.slug}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-100 bg-rose-50/40 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="flex items-center gap-1.5 font-serif text-lg font-bold text-rose-950">
                        <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                        {site.names.sender} ♥ {site.names.partner}
                      </h3>
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-rose-700">
                        {site.template}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-rose-950/70">
                      Link: <code>/s/{site.slug}</code> • {site.photosCount}{" "}
                      photos •{" "}
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3 w-3" /> {site.views} views
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/s/${site.slug}`}
                      target="_blank"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open
                    </Link>
                    <Link
                      href={`/create?edit=${encodeURIComponent(
                        site.slug
                      )}&token=${encodeURIComponent(site.editToken)}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-bold text-purple-800 hover:bg-purple-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Page
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingSite(site);
                        deleteDialogRef.current?.showModal();
                      }}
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
      </main>

      {/* Permanent Delete Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="manage-delete-title"
        className="w-full max-w-sm rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl"
      >
        <h1
          id="manage-delete-title"
          className="font-serif text-xl font-bold text-rose-950"
        >
          Permanently delete /s/{deletingSite?.slug}?
        </h1>
        <p className="mt-2 text-sm text-rose-950/75">
          This will permanently delete the website and all{" "}
          {deletingSite?.photosCount || 0} uploaded photo(s) from Cloudinary.
          This cannot be undone.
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
            disabled={deleting}
            onClick={confirmDelete}
            className="min-h-[44px] rounded-full bg-red-600 px-5 text-sm font-bold text-white hover:bg-red-700"
          >
            {deleting ? "Deleting..." : "Delete Forever"}
          </button>
        </div>
      </dialog>

      <Footer />
    </div>
  );
}
