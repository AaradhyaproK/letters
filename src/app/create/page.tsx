import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CreateWizard } from "@/components/create/CreateWizard";

export const metadata = {
  title: "Create Your Gift Website in 2 Minutes (Starting at ₹49)",
  description:
    "Personalize your Valentine's Day, Birthday, Anniversary, or Proposal surprise website with photos & romantic music and get an instant WhatsApp link.",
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
