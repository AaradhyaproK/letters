import Link from "next/link";
import { ArrowRight, Heart, LayoutGrid } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-romantic text-[#FAF6F0] shadow-lg">
          <Heart className="h-7 w-7" />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#7A1830]">
          404 • Page Not Found
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#2A1118] sm:text-4xl">
          We Couldn&apos;t Find That Page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/70 sm:text-base">
          The link you followed may have been deleted by its creator or typed
          incorrectly. You can return to the homepage or explore our 6
          interactive gift and wedding templates below.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-romantic px-6 py-2.5 text-sm font-bold text-[#FAF6F0] shadow-md"
          >
            Go to Homepage
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/templates"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#DFCFC3] bg-white px-6 py-2.5 text-sm font-bold text-[#4E1818] hover:bg-[#F1E6DB]"
          >
            <LayoutGrid className="h-4 w-4 text-[#7A1830]" />
            Browse Templates
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
