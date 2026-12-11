import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CreateWizard } from "@/components/create/CreateWizard";
import { TEMPLATES } from "@/lib/constants";

interface PageProps {
  params: { template: string };
}

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ template: t.id }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const tpl = TEMPLATES.find((t) => t.id === params.template);
  if (!tpl) return {};
  return {
    title: `Create ${tpl.name} Website`,
    description: `${tpl.description} Personalize with photos & music in 2 minutes.`,
    alternates: { canonical: `/create/${tpl.id}` },
    openGraph: {
      title: `Create ${tpl.name} — LoveLink`,
      description: tpl.tagline,
      images: [tpl.previewImage],
    },
  };
}

export default function CreateTemplatePage({ params }: PageProps) {
  const tpl = TEMPLATES.find((t) => t.id === params.template);
  if (!tpl) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-[#fff9fb]">
      <Navbar />
      <main className="flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl rounded-3xl border border-rose-100 bg-white p-10 text-center text-sm text-rose-950/60">
              Loading {tpl.name} creator...
            </div>
          }
        >
          <CreateWizard defaultTemplate={tpl.id} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
