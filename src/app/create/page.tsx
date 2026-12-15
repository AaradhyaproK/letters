import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { CreateWizard } from "@/components/create/CreateWizard";

export const metadata = {
  title: "Craft Your Personalized Emotional Gift",
  description:
    "Share your unspoken thoughts and favourite couple photos seamlessly in a heartfelt surprise website for the one you love.",
  alternates: { canonical: "/create" },
  robots: { index: false, follow: false },
};

export default function CreatePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <main className="flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl rounded-3xl border border-[#E8DAD0] bg-white p-10 text-center text-sm text-[#2A1118]/60">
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
