import React from "react";
import Link from "next/link";
import PageHeader from "@/components/public/PageHeader";
import { CalendarCheck, CheckCircle2, Zap, Waves, Target, CircleDot, Hand, Sparkles } from "lucide-react";

const CONDITIONS_WE_TREAT = [
  { name: "Low back pain", desc: "Lumbar strain, disc stiffness, and posture-driven lower back pain." },
  { name: "Heel pain", desc: "Plantar fasciitis, Achilles tightness, and morning heel soreness." },
  { name: "Neck pain", desc: "Cervical stiffness, tech-neck tension, and upper back muscle spasm." },
  { name: "Post Surgical Rehab", desc: "Structured home recovery after knee, hip, shoulder, or spine surgery." },
  { name: "Shoulder pain", desc: "Rotator cuff strain, impingement, and painful overhead movement." },
  { name: "Knee pain", desc: "Ligament strain, patellofemoral pain, and stair-climbing discomfort." },
  { name: "Ankle Sprain", desc: "Swelling control, joint stability, and safe return to walking." },
  { name: "Frozen shoulder", desc: "Progressive mobilization to restore pain-free shoulder range." },
  { name: "Arthritis", desc: "Joint-friendly strengthening and pain relief for knee, hip, and hand arthritis." },
  { name: "Bell's palsy / Facial palsy", desc: "Targeted facial muscle retraining, gentle stimulation, and symmetry recovery." },
  { name: "Radiating Pain", desc: "Nerve-gliding and decompression care for sciatica and arm/leg tingling." },
];

const TREATMENT_APPROACHES = [
  {
    name: "TENS",
    desc: "Transcutaneous electrical nerve stimulation for fast, drug-free pain relief.",
    icon: Zap,
  },
  {
    name: "IFT & Ultrasound",
    desc: "Portable interferential therapy and therapeutic ultrasound to calm deep inflammation.",
    icon: Waves,
  },
  {
    name: "Dry Needling",
    desc: "Precision trigger-point release to deactivate stubborn muscle knots and spasms.",
    icon: Target,
  },
  {
    name: "Cupping",
    desc: "Myofascial decompression to boost local circulation and ease tight tissue.",
    icon: CircleDot,
  },
  {
    name: "Manual Therapy",
    desc: "Hands-on joint mobilization and guided stretching tailored to your movement.",
    icon: Hand,
  },
  {
    name: "Myofascial Release",
    desc: "Sustained, gentle tissue release to restore flexibility and reduce stiffness.",
    icon: Sparkles,
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PageHeader
        title="Home-Visit Services"
        subtitle="Targeted physiotherapy for 11 core conditions using portable clinical equipment and hands-on manual care — delivered at your doorstep."
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
        {/* Conditions We Treat */}
        <section className="space-y-6">
          <div className="space-y-1 reveal-on-scroll">
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-2xl sm:text-3xl font-bold text-brand-green dark:text-white"
            >
              Conditions We Treat
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Tap any condition below to schedule a 1-on-1 home visit.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 reveal-stagger">
            {CONDITIONS_WE_TREAT.map((item) => (
              <Link
                key={item.name}
                href={`/book?condition=${encodeURIComponent(item.name)}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2 hover:border-homefit-green transition-colors shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4.5 w-4.5 text-homefit-green shrink-0" />
                  <h3 className="text-base font-bold text-brand-green dark:text-white group-hover:text-homefit-green transition-colors">
                    {item.name}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pl-6">
                  {item.desc}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Our Treatment Approach */}
        <section className="space-y-6">
          <div className="space-y-1 reveal-on-scroll">
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-2xl sm:text-3xl font-bold text-brand-green dark:text-white"
            >
              Our Treatment Approach
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Portable clinical modalities and hands-on therapy brought straight to your home.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 reveal-stagger">
            {TREATMENT_APPROACHES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-homefit-green/12 text-homefit-green">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="text-base font-bold text-brand-green dark:text-white">
                      {item.name}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 reveal-scale">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg sm:text-xl font-bold text-brand-green dark:text-white">
              Ready for a home-visit session?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Available across Whitefield, Varthur, Channasandra, Nagondanahalli, Hope Farm Circle, ITPL &amp; Hoodi.
            </p>
          </div>
          <Link
            href="/book"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#4f8a0f] hover:bg-[#3f710a] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors shrink-0"
          >
            <CalendarCheck className="h-4.5 w-4.5" />
            Book Home Visit
          </Link>
        </div>
      </main>
    </div>
  );
}
