"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F0] px-4 text-center text-[#2A1118]">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#7A1830]">
        LoveLink
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#2A1118]/75">
        Please try refreshing the page or return home.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-[#7A1830] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-md transition hover:bg-[#5B1123]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-[#DFCFC3] bg-white px-6 py-2.5 text-sm font-semibold text-[#4E1818] hover:bg-[#F5EFE6]"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}
