import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CreateWizard } from "@/components/create/CreateWizard";

export const metadata = {
  title: "Craft Your Personalized Emotional Gift",
  description:
    "Share your unspoken thoughts, favourite couple photos, and romantic music seamlessly in a heartfelt surprise website for the one you love.",
  alternates: { canonical: "/create" },
};

export default function CreatePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fff9fb]">
      <Navbar />
      <main className="flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl rounded-3xl border border-rose-100 bg-white p-10 text-center text-sm text-rose-950/60">
              Loading LoveLink creator...
            </div>
          }
        >
          <CreateWizard />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
