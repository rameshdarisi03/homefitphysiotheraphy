"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CalendarCheck,
  MapPin,
  CheckCircle2,
  ChevronRight,
  Stethoscope,
  Zap,
  Waves,
  Target,
  CircleDot,
  Hand,
  Sparkles,
  Home as HomeIcon,
  ClipboardCheck,
  Activity,
} from "lucide-react";
import { FEATURES } from "@/lib/features";

interface ConditionItem {
  name: string;
  summary: string;
}

const CONDITIONS_WE_TREAT: ConditionItem[] = [
  {
    name: "Low back pain",
    summary: "Lumbar strain, disc-related stiffness, and posture-driven lower back pain.",
  },
  {
    name: "Heel pain",
    summary: "Plantar fasciitis, Achilles tightness, and morning first-step heel soreness.",
  },
  {
    name: "Neck pain",
    summary: "Cervical stiffness, tech-neck tension, and upper trapezius muscle spasm.",
  },
  {
    name: "Post Surgical Rehab",
    summary: "Structured home recovery after knee, hip, shoulder, or spine surgery.",
  },
  {
    name: "Shoulder pain",
    summary: "Rotator cuff strain, impingement, and painful overhead movement.",
  },
  {
    name: "Knee pain",
    summary: "Ligament strain, patellofemoral pain, and stair-climbing discomfort.",
  },
  {
    name: "Ankle Sprain",
    summary: "Swelling control, joint stability, and safe return to walking and sport.",
  },
  {
    name: "Frozen shoulder",
    summary: "Progressive capsule mobilization to restore pain-free shoulder range.",
  },
  {
    name: "Arthritis",
    summary: "Joint-friendly strengthening and pain relief for knee, hip, and hand arthritis.",
  },
  {
    name: "Bell's palsy / Facial palsy",
    summary: "Targeted facial muscle retraining, gentle stimulation, and symmetry recovery.",
  },
  {
    name: "Radiating Pain",
    summary: "Nerve-gliding and decompression care for sciatica and arm/leg tingling.",
  },
];

interface TreatmentModality {
  name: string;
  detail: string;
  icon: typeof Zap;
}

const TREATMENT_APPROACH: TreatmentModality[] = [
  {
    name: "TENS",
    detail: "Transcutaneous electrical nerve stimulation for fast, drug-free pain relief.",
    icon: Zap,
  },
  {
    name: "IFT & Ultrasound",
    detail: "Portable interferential therapy and therapeutic ultrasound to calm deep inflammation.",
    icon: Waves,
  },
  {
    name: "Dry Needling",
    detail: "Precision trigger-point release to deactivate stubborn muscle knots and spasms.",
    icon: Target,
  },
  {
    name: "Cupping",
    detail: "Myofascial decompression to boost local circulation and ease tight tissue.",
    icon: CircleDot,
  },
  {
    name: "Manual Therapy",
    detail: "Hands-on joint mobilization and guided stretching tailored to your movement.",
    icon: Hand,
  },
  {
    name: "Myofascial Release",
    detail: "Sustained, gentle tissue release to restore flexibility and reduce stiffness.",
    icon: Sparkles,
  },
];

const SERVICE_AREAS = [
  "Whitefield",
  "Channasandra",
  "Hope Farm Circle",
  "ITPL",
  "Nagondanahalli",
  "Varthur",
];

export default function Home() {
  const [selectedCondition, setSelectedCondition] = useState<string>(
    CONDITIONS_WE_TREAT[0].name
  );

  const activeCondition =
    CONDITIONS_WE_TREAT.find((c) => c.name === selectedCondition) ??
    CONDITIONS_WE_TREAT[0];

  return (
    <div className="flex flex-col bg-brand-bg text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-20 sm:pb-0">
      {/* 1. HERO */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-brand-sand/60 dark:bg-slate-900 px-3 py-1.5 text-sm font-medium text-brand-green dark:text-teal-400">
                <HomeIcon className="h-4 w-4 shrink-0" />
                <span>Home-Visit Physiotherapy · East Bengaluru</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                Clinical physiotherapy, delivered at your doorstep.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                One-on-one home-visit sessions with Dr. Sourav (PT) across Whitefield, Channasandra, Hope Farm Circle, ITPL, Nagondanahalli, and Varthur — bringing portable electrotherapy and hands-on rehab directly to you.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/book"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-brand-green px-6 py-3 text-base font-semibold text-white hover:bg-brand-green-hover transition-colors"
                >
                  <CalendarCheck className="h-5 w-5" />
                  Book a Home Visit
                </Link>
                <a
                  href="#conditions"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-base font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  See Conditions We Treat
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                <Image
                  src="/images/hero_physio_session.webp"
                  alt="One-on-one physiotherapy session"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CONDITIONS WE TREAT */}
      <section
        id="conditions"
        className="scroll-mt-16 py-12 sm:py-16 border-b border-slate-200 dark:border-slate-800"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Conditions We Treat
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Tap any condition below to see how home-visit physiotherapy helps and book your session.
            </p>
          </div>

          {/* Mobile & Desktop interactive condition selector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CONDITIONS_WE_TREAT.map((item) => {
                const isSelected = item.name === selectedCondition;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setSelectedCondition(item.name)}
                    className={`flex min-h-[48px] w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm sm:text-base font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "border-brand-green bg-brand-green/10 text-brand-green dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-300"
                        : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>{item.name}</span>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-opacity ${
                        isSelected ? "opacity-100" : "opacity-40"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Selected Condition Detail Card (stays right below on mobile for thumb access) */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-green/10 text-brand-green dark:bg-teal-950 dark:text-teal-400">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {activeCondition.name}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeCondition.summary}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row lg:flex-col gap-2.5">
                <Link
                  href={`/book?condition=${encodeURIComponent(activeCondition.name)}`}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-brand-green px-4 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-brand-green-hover transition-colors"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book for {activeCondition.name}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR TREATMENT APPROACH */}
      <section
        id="treatments"
        className="scroll-mt-16 py-12 sm:py-16 bg-white dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Our Treatment Approach
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Every home visit combines hands-on manual care with portable clinical modalities — no travel or clinic waiting room needed.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TREATMENT_APPROACH.map((modality) => {
              const Icon = modality.icon;
              return (
                <div
                  key={modality.name}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-brand-bg/60 dark:bg-slate-900 p-5 space-y-2.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-brand-green dark:text-teal-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                      {modality.name}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {modality.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. HOW HOME VISITS WORK */}
      <section className="py-12 sm:py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              How Home Visits Work
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Simple, predictable doorstep care from booking to recovery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-brand-green/10 text-sm font-bold text-brand-green dark:bg-teal-950 dark:text-teal-400">
                1
              </span>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Book your preferred slot
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Pick a morning or evening time online and share your apartment or home address.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-brand-green/10 text-sm font-bold text-brand-green dark:bg-teal-950 dark:text-teal-400">
                2
              </span>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Physio arrives with portable kit
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Dr. Sourav (PT) brings TENS, IFT, Ultrasound, dry needling, and cupping gear right to your home.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-brand-green/10 text-sm font-bold text-brand-green dark:bg-teal-950 dark:text-teal-400">
                3
              </span>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Track recovery between visits
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Follow your prescribed home exercises and session notes anytime via Patient Hub.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SERVICE AREAS & ABOUT ME */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Service Areas */}
          <div id="areas" className="lg:col-span-5 scroll-mt-16 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Service Areas
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Home visits are currently available across these East Bengaluru localities:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {SERVICE_AREAS.map((area) => (
                <div
                  key={area}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  <MapPin className="h-4 w-4 text-brand-green dark:text-teal-400 shrink-0" />
                  <span>{area}</span>
                </div>
              ))}
            </div>
          </div>

          {/* About Me (Dr. Sourav - no portrait image) */}
          <div
            id="about"
            className="lg:col-span-7 scroll-mt-16 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                About Me
              </h2>
              <p className="text-base font-semibold text-brand-green dark:text-teal-400">
                Dr. Sourav (PT) — Home-Visit Physiotherapist
              </p>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              I started HomeFit Physiotherapy so patients recovering from pain, stiffness, or surgery don&apos;t have to battle Bengaluru traffic to get attentive care. Every session is strictly 1-on-1 at your home, combining thorough assessment, manual therapy, and portable clinical modalities tailored to your daily routine.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-green dark:text-teal-400 shrink-0" />
                <span>Dedicated 1-on-1 home sessions</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-green dark:text-teal-400 shrink-0" />
                <span>Portable TENS, IFT &amp; Ultrasound</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-green dark:text-teal-400 shrink-0" />
                <span>Dry needling &amp; cupping certified</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-green dark:text-teal-400 shrink-0" />
                <span>Custom home exercise follow-ups</span>
              </li>
            </ul>

            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                href="/book"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-brand-green px-5 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-brand-green-hover transition-colors"
              >
                <CalendarCheck className="h-4 w-4" />
                Schedule with Dr. Sourav
              </Link>
              {FEATURES.enablePatientHub && (
                <Link
                  href="/patienthub/login"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Activity className="h-4 w-4" />
                  Patient Hub
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ONE-HAND MOBILE STICKY BOTTOM BAR (< sm) */}
      <div className="fixed inset-x-0 bottom-0 z-40 sm:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2">
          <a
            href="#conditions"
            className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            <ClipboardCheck className="h-4 w-4 text-brand-green dark:text-teal-400" />
            Conditions
          </a>
          <Link
            href="/book"
            className="flex min-h-[46px] flex-[1.6] items-center justify-center gap-2 rounded-lg bg-brand-green px-4 text-sm font-semibold text-white hover:bg-brand-green-hover transition-colors"
          >
            <CalendarCheck className="h-4 w-4" />
            Book Home Visit
          </Link>
        </div>
      </div>
    </div>
  );
}
