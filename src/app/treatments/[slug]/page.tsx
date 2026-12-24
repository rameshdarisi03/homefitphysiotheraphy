import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Home,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { HOME_TREATMENTS, getTreatmentBySlug } from "@/data/homeTreatments";

export function generateStaticParams() {
  return HOME_TREATMENTS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const treatment = getTreatmentBySlug(slug);
  if (!treatment) {
    return { title: "Treatment Not Found" };
  }

  const pageUrl = `https://homefitphysiotheraphy.vercel.app/treatments/${treatment.slug}`;

  return {
    title: `${treatment.name} at Home in Bengaluru`,
    description: `${treatment.shortDesc} at home in Bengaluru by HomeFit Physiotherapy. ${treatment.heroSummary}`,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${treatment.name} at Home in Bengaluru | HomeFit Physiotherapy`,
      description: treatment.shortDesc,
      url: pageUrl,
      images: [
        {
          url: treatment.image,
          width: 1200,
          height: 675,
          alt: treatment.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${treatment.name} at Home in Bengaluru | HomeFit Physiotherapy`,
      description: treatment.shortDesc,
      images: [treatment.image],
    },
  };
}

export default async function TreatmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const treatment = getTreatmentBySlug(slug);
  if (!treatment) notFound();

  const otherTreatments = HOME_TREATMENTS.filter((t) => t.slug !== treatment.slug);
  const waText = encodeURIComponent(
    `Hello HomeFit Physiotherapy, I would like to book a home visit for ${treatment.name}.`
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://homefitphysiotheraphy.vercel.app",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Treatments",
            item: "https://homefitphysiotheraphy.vercel.app/#treatments",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: treatment.name,
            item: `https://homefitphysiotheraphy.vercel.app/treatments/${treatment.slug}`,
          },
        ],
      },
      {
        "@type": "MedicalTherapy",
        name: `${treatment.name} at Home`,
        description: treatment.heroSummary,
        image: `https://homefitphysiotheraphy.vercel.app${treatment.image}`,
        provider: {
          "@id": "https://homefitphysiotheraphy.vercel.app/#business",
        },
        relevantSpecialty: {
          "@type": "MedicalSpecialty",
          name: "Physiotherapy",
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-brand-bg text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* Top Breadcrumb & Hero */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
            <Link
              href="/#treatments"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-green hover:text-brand-green-hover transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Treatments</span>
            </Link>
            <nav className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <Link href="/" className="hover:text-brand-green transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/#treatments" className="hover:text-brand-green transition-colors">
                Treatments
              </Link>
              <span>/</span>
              <span className="font-semibold text-slate-800">{treatment.name}</span>
            </nav>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Copy */}
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-homefit-green/12 px-3 py-1 text-xs font-bold text-[#4f8a0f]">
                <Sparkles className="h-3.5 w-3.5" />
                {treatment.typeLabel}
              </span>

              <h1
                style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-brand-green leading-tight"
              >
                {treatment.name}
              </h1>

              <p className="text-base sm:text-lg font-semibold text-slate-800">
                {treatment.shortDesc}
              </p>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {treatment.heroSummary}
              </p>

              {/* Quick Facts Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl border border-slate-200 bg-brand-bg/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-[#4f8a0f]" />
                    <span>Session Time</span>
                  </div>
                  <p className="text-sm font-bold text-brand-green mt-0.5">
                    {treatment.duration}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-brand-bg/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Home className="h-3.5 w-3.5 text-[#4f8a0f]" />
                    <span>Location</span>
                  </div>
                  <p className="text-sm font-bold text-brand-green mt-0.5">
                    {treatment.setting}
                  </p>
                </div>

                <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 bg-brand-bg/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#4f8a0f]" />
                    <span>Care Style</span>
                  </div>
                  <p className="text-sm font-bold text-brand-green mt-0.5">
                    1-on-1 Guided
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={`/book?condition=${encodeURIComponent(treatment.name)}`}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#4f8a0f] hover:bg-[#3f710a] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors"
                >
                  <CalendarCheck className="h-4.5 w-4.5" />
                  <span>Book Home Visit</span>
                </Link>

                <a
                  href={`https://wa.me/919187517977?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-brand-green/30 bg-white hover:bg-brand-green hover:text-white px-6 py-3 text-sm font-bold text-brand-green transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  <span>Ask on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Hero Image */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-md aspect-[16/10]">
                <img
                  src={treatment.image}
                  alt={treatment.alt}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        {/* How It Works */}
        <div className="space-y-5">
          <h2
            style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
            className="text-2xl sm:text-3xl font-bold text-brand-green"
          >
            How It Works at Home
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {treatment.howItWorks.map((step, i) => (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-2.5"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-green text-white text-xs font-extrabold">
                  {i + 1}
                </span>
                <h3 className="text-base font-bold text-brand-green">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Benefits + Ideal Conditions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-xl sm:text-2xl font-bold text-brand-green"
            >
              Key Benefits
            </h2>
            <ul className="space-y-3">
              {treatment.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#4f8a0f] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-xl sm:text-2xl font-bold text-brand-green"
            >
              Conditions It Helps
            </h2>
            <p className="text-xs text-slate-500">
              Tap any condition below to pre-select it while booking your home visit:
            </p>
            <div className="flex flex-wrap gap-2">
              {treatment.idealFor.map((cond) => (
                <Link
                  key={cond}
                  href={`/book?condition=${encodeURIComponent(cond)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-brand-bg px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-brand-green hover:bg-brand-green hover:text-white transition-colors"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4f8a0f] shrink-0" />
                  <span>{cond}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* What to Expect & Safety */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-[#cde4aa] bg-[#f2f9e8] p-5 sm:p-6 space-y-2">
            <h3 className="text-sm font-bold text-[#365f0a]">
              What to Expect During Your Session
            </h3>
            <p className="text-sm text-[#365f0a]/90 leading-relaxed">
              {treatment.whatToExpect}
            </p>
          </div>

          <div className="rounded-2xl border border-brand-green/20 bg-[#edf3fa] p-5 sm:p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-brand-green">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Safety &amp; Comfort Note</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {treatment.safetyNote}
            </p>
          </div>
        </div>

        {/* Explore Other Treatments */}
        <div className="space-y-5 pt-2">
          <div className="flex items-center justify-between gap-4">
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-xl sm:text-2xl font-bold text-brand-green"
            >
              Other Home-Visit Treatments
            </h2>
            <Link
              href="/#treatments"
              className="text-xs sm:text-sm font-semibold text-[#4f8a0f] hover:underline shrink-0"
            >
              View all
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherTreatments.map((item) => (
              <Link
                key={item.slug}
                href={`/treatments/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-brand-green/50 hover:shadow-md transition-all"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-brand-green truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.duration}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4f8a0f] shrink-0">
                    Read
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
