import Link from "next/link";
import { ArrowRight, Check, Eye, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { TEMPLATES } from "@/lib/constants";

export const metadata = {
  title: "Romantic Gift Website Templates — Valentine, Birthday & Proposal",
  description:
    "Browse 5 interactive romantic website templates: Will You Marry Me Proposal, Birthday Surprise, Love Story Timeline, Reasons I Love You, and Polaroid Photo Gallery.",
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fff9fb]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-semibold text-rose-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-rose-500" />
            5 Interactive Gift Experiences
          </div>
          <h1 className="font-serif text-3xl font-bold text-rose-950 sm:text-5xl">
            Every{" "}
            <span className="text-gradient-romantic">Heartfelt Story</span>{" "}
            Deserves Its Own Stage
          </h1>
          <p className="mt-3 text-sm text-rose-950/70 sm:text-base">
            Share your unspoken thoughts seamlessly—each keepsake opens with an
            envelope seal, floating hearts, and confetti celebration. Preview any
            live demo before you create.
          </p>
        </div>

        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((tpl, idx) => (
            <article
              key={tpl.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-lg shadow-rose-500/5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-500/15"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-rose-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tpl.previewImage}
                  alt={`${tpl.name} preview`}
                  width={900}
                  height={560}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  loading={idx > 2 ? "lazy" : "eager"}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-rose-700 shadow-sm">
                  {tpl.badge}
                </span>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <h2 className="font-serif text-2xl font-bold">{tpl.name}</h2>
                  <p className="text-xs text-white/85">{tpl.tagline}</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-sm leading-relaxed text-rose-950/75">
                    {tpl.description}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs font-medium text-rose-950/80">
                    {tpl.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-rose-500" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <Link
                    href={`/s/${tpl.demoSlug}`}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    <Eye className="h-4 w-4" />
                    Live Demo
                  </Link>
                  <Link
                    href={`/create/${tpl.id}`}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-romantic px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition-transform hover:scale-[1.02]"
                  >
                    Create This
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
