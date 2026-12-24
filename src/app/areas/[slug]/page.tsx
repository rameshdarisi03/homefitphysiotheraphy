import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { SERVICE_AREAS, getServiceAreaBySlug } from "@/data/serviceAreas";
import { CONDITIONS_CARDS, HOME_TREATMENTS } from "@/data/homeTreatments";

export function generateStaticParams() {
  return SERVICE_AREAS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = getServiceAreaBySlug(slug);
  if (!area) {
    return { title: "Area Not Found" };
  }

  const pageUrl = `https://homefitphysiotheraphy.vercel.app/areas/${area.slug}`;
  const title = `Home Physiotherapy in ${area.name}, Bengaluru`;
  const description = `Best home physiotherapy services in ${area.name}, Bengaluru (${area.pinCode}). 1-on-1 doorstep care by Dr. Sourav Roy (PT) & team for back pain, knee pain, rehab, dry needling & cupping.`;

  return {
    title,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${title} | HomeFit Physiotherapy`,
      description,
      url: pageUrl,
      images: [
        {
          url: "/images/og-homefit.jpg",
          width: 1200,
          height: 630,
          alt: `HomeFit Physiotherapy — Home Visits in ${area.name}, Bengaluru`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | HomeFit Physiotherapy`,
      description,
      images: ["/images/og-homefit.jpg"],
    },
  };
}

export default async function AreaLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const area = getServiceAreaBySlug(slug);
  if (!area) notFound();

  const nearbyAreas = area.nearbySlugs
    .map((s) => getServiceAreaBySlug(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const waText = encodeURIComponent(
    `Hello HomeFit Physiotherapy, I would like to book a home-visit physiotherapy session in ${area.name}, Bengaluru.`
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
            name: "Locations",
            item: "https://homefitphysiotheraphy.vercel.app/#locations",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `Home Physiotherapy in ${area.name}`,
            item: `https://homefitphysiotheraphy.vercel.app/areas/${area.slug}`,
          },
        ],
      },
      {
        "@type": "MedicalBusiness",
        name: `HomeFit Physiotherapy — ${area.name}`,
        url: `https://homefitphysiotheraphy.vercel.app/areas/${area.slug}`,
        telephone: "+91 91875 17977",
        email: "roysourav5654@gmail.com",
        image: "https://homefitphysiotheraphy.vercel.app/images/og-homefit.jpg",
        description: area.intro,
        areaServed: {
          "@type": "Place",
          name: `${area.name}, Bengaluru ${area.pinCode}`,
        },
        medicalSpecialty: "Physiotherapy",
        parentOrganization: {
          "@id": "https://homefitphysiotheraphy.vercel.app/#business",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: area.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-brand-bg text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/#locations"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-green hover:text-brand-green-hover transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Service Areas</span>
            </Link>
            <nav className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <Link href="/" className="hover:text-brand-green transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/#locations" className="hover:text-brand-green transition-colors">
                Locations
              </Link>
              <span>/</span>
              <span className="font-semibold text-slate-800">{area.name}</span>
            </nav>
          </div>

          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-homefit-green/12 px-3 py-1 text-xs font-bold text-[#4f8a0f]">
              <MapPin className="h-3.5 w-3.5" />
              {area.name}, Bengaluru — {area.pinCode}
            </span>

            <h1
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-brand-green leading-tight"
            >
              {area.headline}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {area.intro}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-brand-bg/70 p-3.5">
                <MapPin className="h-4 w-4 text-[#4f8a0f] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Areas Covered
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-slate-800 mt-0.5">
                    {area.coverageSummary}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-brand-bg/70 p-3.5">
                <Clock className="h-4 w-4 text-[#4f8a0f] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Home-Visit Timings
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-slate-800 mt-0.5">
                    {area.timing}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href={`/book?area=${encodeURIComponent(area.name)}`}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#4f8a0f] hover:bg-[#3f710a] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors"
              >
                <CalendarCheck className="h-4.5 w-4.5" />
                <span>Book Home Visit in {area.name}</span>
              </Link>
              <a
                href={`https://wa.me/919187517977?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-brand-green/30 bg-white hover:bg-brand-green hover:text-white px-6 py-3 text-sm font-bold text-brand-green transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>WhatsApp +91 91875 17977</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        {/* Why Home Visits + Conditions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-xl sm:text-2xl font-bold text-brand-green"
            >
              Why Choose HomeFit in {area.name}
            </h2>
            <ul className="space-y-3">
              {area.whyHomeVisit.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#4f8a0f] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 rounded-xl bg-[#edf3fa] px-4 py-3 text-xs font-semibold text-brand-green">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Led by Dr. Sourav Roy (PT) &amp; certified home-visit physiotherapists</span>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-xl sm:text-2xl font-bold text-brand-green"
            >
              Conditions We Treat at Home
            </h2>
            <p className="text-xs text-slate-500">
              Tap any condition to pre-select it while booking a home visit in {area.name}:
            </p>
            <div className="flex flex-wrap gap-2">
              {CONDITIONS_CARDS.map((cond) => (
                <Link
                  key={cond.name}
                  href={`/book?area=${encodeURIComponent(area.name)}&condition=${encodeURIComponent(cond.name)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-brand-bg px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-brand-green hover:bg-brand-green hover:text-white transition-colors"
                >
                  <span>{cond.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Treatments Available */}
        <div className="space-y-5">
          <h2
            style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
            className="text-xl sm:text-2xl font-bold text-brand-green"
          >
            Portable Therapies We Bring to {area.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {HOME_TREATMENTS.map((item) => (
              <Link
                key={item.slug}
                href={`/treatments/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-brand-green/50 hover:shadow-md transition-all"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-brand-green truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.shortDesc}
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

        {/* Area FAQs */}
        <div className="space-y-4">
          <h2
            style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
            className="text-xl sm:text-2xl font-bold text-brand-green"
          >
            Frequently Asked Questions — {area.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {area.faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-2"
              >
                <h3 className="text-sm font-bold text-brand-green leading-snug">
                  {faq.q}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Nearby Areas */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <h2
            style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
            className="text-lg font-bold text-brand-green"
          >
            Nearby Bengaluru Areas We Also Serve
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {nearbyAreas.map((n) => (
              <Link
                key={n.slug}
                href={`/areas/${n.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-brand-bg px-4 py-2 text-xs sm:text-sm font-semibold text-brand-green hover:bg-brand-green hover:text-white hover:border-brand-green transition-colors"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Home Physiotherapy in {n.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
