import type { Metadata } from "next";
import { Geist, Geist_Mono, Great_Vibes, Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";
import FloatingWhatsAppButton from "@/components/public/FloatingWhatsAppButton";
import PWAGuardrail from "@/components/PWAGuardrail";
import DynamicManifest from "@/components/DynamicManifest";
import ScrollRevealObserver from "@/components/public/ScrollRevealObserver";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const signatureFont = Great_Vibes({
  variable: "--font-signature",
  subsets: ["latin"],
  weight: "400",
});

const serifFont = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const montserratFont = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://homefitphysiotheraphy.vercel.app"),
  title: {
    default: "HomeFit Physiotherapy | Best Home Physiotherapy in Bengaluru",
    template: "%s | HomeFit Physiotherapy",
  },
  description:
    "Best home physiotherapy services in Bengaluru by Dr. Sourav Roy (PT) & team. 1-on-1 pain relief, rehab, TENS, dry needling & cupping at your doorstep.",
  keywords: [
    "best home physiotherapy in Bengaluru",
    "home physiotherapy services Bengaluru",
    "physiotherapist at home Bengaluru",
    "home visit physiotherapy Whitefield",
    "home visit physiotherapy Varthur",
    "HomeFit Physiotherapy",
    "physiotherapy Hoodi Panathur Balagere",
    "back pain physiotherapy at home Bengaluru",
    "knee pain physiotherapy at home Bengaluru",
    "post surgical rehab home visit Bengaluru",
    "dry needling cupping home visit Bengaluru",
    "Dr. Sourav Roy physiotherapist",
    "Dr. Anand physiotherapist",
  ],
  authors: [{ name: "HomeFit Physiotherapy", url: "https://homefitphysiotheraphy.vercel.app" }],
  creator: "HomeFit Physiotherapy",
  publisher: "HomeFit Physiotherapy",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico" },
      { url: "/images/homefit_pwa_512.png", sizes: "512x512", type: "image/png" }
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/images/homefit_pwa_512.png" }
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://homefitphysiotheraphy.vercel.app",
    title: "HomeFit Physiotherapy | Best Home Physiotherapy in Bengaluru",
    description:
      "Personalized 1-on-1 home-visit physiotherapy, pain relief, and post-surgical rehabilitation at your doorstep across Bengaluru — Varthur, Whitefield, Hoodi, Panathur, Immadihalli & Balagere.",
    siteName: "HomeFit Physiotherapy",
    images: [
      {
        url: "/images/og-homefit.jpg",
        width: 1200,
        height: 630,
        alt: "HomeFit Physiotherapy — Best Home Physiotherapy Services in Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HomeFit Physiotherapy | Best Home Physiotherapy in Bengaluru",
    description:
      "Best home physiotherapy services in Bengaluru. 1-on-1 doorstep care with portable TENS, IFT, ultrasound, dry needling & cupping.",
    images: ["/images/og-homefit.jpg"],
  },
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app",
  },
};

const clinicStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MedicalBusiness",
      "@id": "https://homefitphysiotheraphy.vercel.app/#business",
      name: "HomeFit Physiotherapy",
      alternateName: ["HomeFit Physiotherapy Bengaluru", "HomeFit Physio"],
      url: "https://homefitphysiotheraphy.vercel.app",
      logo: "https://homefitphysiotheraphy.vercel.app/images/homefit_logo.png",
      image: "https://homefitphysiotheraphy.vercel.app/images/og-homefit.jpg",
      description:
        "Best home physiotherapy services in Bengaluru — personalized 1-on-1 home-visit physiotherapy, manual therapy, dry needling, cupping, TENS, IFT & ultrasound, and post-surgical rehabilitation.",
      telephone: "+91 91875 17977",
      email: "roysourav5654@gmail.com",
      priceRange: "₹₹",
      areaServed: [
        { "@type": "City", name: "Bengaluru" },
        { "@type": "Place", name: "Whitefield, Bengaluru" },
        { "@type": "Place", name: "Varthur, Bengaluru" },
        { "@type": "Place", name: "Hoodi, Bengaluru" },
        { "@type": "Place", name: "Panathur, Bengaluru" },
        { "@type": "Place", name: "Immadihalli, Bengaluru" },
        { "@type": "Place", name: "Balagere, Bengaluru" },
      ],
      medicalSpecialty: [
        "Physiotherapy",
        "Orthopedic",
        "PhysicalMedicine",
      ],
      availableService: [
        { "@type": "MedicalTherapy", name: "TENS Electrotherapy at Home" },
        { "@type": "MedicalTherapy", name: "IFT & Ultrasound Therapy at Home" },
        { "@type": "MedicalTherapy", name: "Dry Needling at Home" },
        { "@type": "MedicalTherapy", name: "Cupping Therapy at Home" },
        { "@type": "MedicalTherapy", name: "Manual Therapy at Home" },
        { "@type": "MedicalTherapy", name: "Myofascial Release at Home" },
      ],
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "09:30",
          closes: "20:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Sunday"],
          opens: "09:00",
          closes: "17:00",
        },
      ],
      founder: {
        "@type": "Person",
        name: "Dr. Sourav Roy (PT)",
        jobTitle: "Lead Home-Visit Physiotherapist",
      },
      potentialAction: {
        "@type": "ReserveAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: "https://homefitphysiotheraphy.vercel.app/book",
          inLanguage: "en-IN",
          actionPlatform: [
            "http://schema.org/DesktopWebPlatform",
            "http://schema.org/MobileWebPlatform",
          ],
        },
        result: {
          "@type": "Reservation",
          name: "Book Home-Visit Physiotherapy",
        },
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://homefitphysiotheraphy.vercel.app/#website",
      url: "https://homefitphysiotheraphy.vercel.app",
      name: "HomeFit Physiotherapy",
      description: "Best home physiotherapy services in Bengaluru. 1-on-1 doorstep care by Dr. Sourav Roy (PT) & team.",
      publisher: {
        "@id": "https://homefitphysiotheraphy.vercel.app/#business"
      },
      hasPart: [
        {
          "@type": "SiteNavigationElement",
          name: "Book Home Visit",
          description: "Schedule your 1-on-1 home-visit physiotherapy session in Bengaluru",
          url: "https://homefitphysiotheraphy.vercel.app/book"
        },
        {
          "@type": "SiteNavigationElement",
          name: "Patient Hub",
          description: "Access your prescribed home exercise routines, visit schedule, and treatment records",
          url: "https://homefitphysiotheraphy.vercel.app/patienthub/login"
        },
        {
          "@type": "SiteNavigationElement",
          name: "TENS Therapy at Home",
          description: "Portable drug-free nerve stimulation for fast pain relief at home",
          url: "https://homefitphysiotheraphy.vercel.app/treatments/tens"
        },
        {
          "@type": "SiteNavigationElement",
          name: "Manual Therapy at Home",
          description: "Hands-on joint mobilization and guided stretching at your doorstep",
          url: "https://homefitphysiotheraphy.vercel.app/treatments/manual-therapy"
        },
        {
          "@type": "SiteNavigationElement",
          name: "Dry Needling at Home",
          description: "Precision trigger-point release for deep muscle knots at home",
          url: "https://homefitphysiotheraphy.vercel.app/treatments/dry-needling"
        },
        {
          "@type": "SiteNavigationElement",
          name: "Cupping Therapy at Home",
          description: "Myofascial decompression to boost local circulation at home",
          url: "https://homefitphysiotheraphy.vercel.app/treatments/cupping"
        }
      ]
    }
  ]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="royal"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${signatureFont.variable} ${serifFont.variable} ${montserratFont.variable} h-full antialiased`}
    >
      <head>
        <link rel="manifest" href="/manifest-patient.json" />
        <meta name="theme-color" id="meta-theme-color" content="#1a4b84" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined') {
                window.addEventListener('beforeinstallprompt', function(e) {
                  e.preventDefault();
                  window.deferredPrompt = e;
                });
              }
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(clinicStructuredData),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `

              try {
                var themeColorMap = {
                  teal: { primary: '#0e5e6f', dark: '#091316' },
                  sage: { primary: '#5d7a6d', dark: '#0f1412' },
                  royal: { primary: '#1a4b84', dark: '#0a0f1d' },
                  office: { primary: '#0078d4', dark: '#0b1320' }
                };
                var savedTheme = localStorage.getItem('gpc_public_theme') || 'royal';
                document.documentElement.setAttribute('data-theme', savedTheme);
                document.documentElement.classList.remove('dark');

                var palette = themeColorMap[savedTheme] || themeColorMap.royal;
                var meta = document.getElementById('meta-theme-color');
                if (meta) {
                  meta.setAttribute('content', palette.primary);
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <DynamicManifest />
        <PWAGuardrail />
        <ScrollRevealObserver />
        <Navbar />
        <main className="flex-grow flex flex-col">{children}</main>
        <Footer />
        <FloatingWhatsAppButton />
      </body>
    </html>
  );
}
