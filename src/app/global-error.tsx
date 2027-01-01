"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F0] px-4 text-center text-[#2A1118]">
        <h1 className="font-serif text-3xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-sm text-[#2A1118]/75">
          Please refresh the page to continue.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 rounded-full bg-[#7A1830] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0]"
        >
          Reload Page
        </button>
      </body>
    </html>
  );
}
