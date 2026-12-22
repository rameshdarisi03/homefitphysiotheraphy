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
    default: "HomeFit Physiotherapy | Home-Visit Care in East Bengaluru",
    template: "%s | HomeFit Physiotherapy",
  },
  description:
    "Expert Physiotherapy. Comfort of Home. Personalized 1-on-1 home-visit physiotherapy and rehabilitation by Dr. Sourav (PT) & Dr. Anand (PT) across Whitefield, Varthur, ITPL, and East Bengaluru.",
  keywords: [
    "home visit physiotherapy Whitefield",
    "home physiotherapy Bengaluru",
    "HomeFit Physiotherapy",
    "physiotherapist at home Hope Farm Circle",
    "physiotherapy Varthur Panathur",
    "post surgical rehab home visit Immadihalli",
    "back pain physiotherapy Hoodi Balagere",
    "dry needling cupping home visit Bengaluru",
    "Dr. Sourav physiotherapist",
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
    title: "HomeFit Physiotherapy | Expert Physiotherapy. Comfort of Home.",
    description:
      "Personalized 1-on-1 home-visit physiotherapy, pain relief, and post-surgical rehabilitation across Varthur, Hoodi, Whitefield, Panathur, Immadihalli, and Balagere.",
    siteName: "HomeFit Physiotherapy",
    images: [
      {
        url: "/images/homefit_pwa_512.png",
        width: 512,
        height: 512,
        alt: "HomeFit Physiotherapy - Home-Visit Physiotherapy in East Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "HomeFit Physiotherapy | Expert Physiotherapy. Comfort of Home.",
    description:
      "Personalized 1-on-1 home-visit physiotherapy across Whitefield, Varthur, ITPL & East Bengaluru. Book a home visit today.",
    images: ["/images/homefit_pwa_512.png"],
  },
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app",
  },
};

const clinicStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "PhysiotherapyClinic",
      "@id": "https://homefitphysiotheraphy.vercel.app/#clinic",
      name: "HomeFit Physiotherapy",
      alternateName: ["HomeFit Physiotherapy Bengaluru", "HomeFit Physio"],
      url: "https://homefitphysiotheraphy.vercel.app",
      logo: "https://homefitphysiotheraphy.vercel.app/images/homefit_logo.png",
      image: "https://homefitphysiotheraphy.vercel.app/images/homefit_pwa_512.png",
      description:
        "Personalized 1-on-1 home-visit physiotherapy, manual therapy, dry needling, cupping, and post-surgical rehabilitation across East Bengaluru.",
      telephone: "+91 91875 17977",
      priceRange: "₹₹",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Whitefield",
        addressRegion: "Bengaluru, Karnataka",
        postalCode: "560066",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 12.9847,
        longitude: 77.7523,
      },
      areaServed: [
        "Varthur",
        "Hoodi",
        "Whitefield",
        "Panathur",
        "Immadihalli",
        "Balagere",
        "Bengaluru",
      ],
      medicalSpecialty: [
        "Physiotherapy",
        "Orthopedic Rehabilitation",
        "Manual Therapy",
        "Post-Surgical Rehabilitation",
        "Pain Management",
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
        name: "Dr. Sourav (PT)",
        jobTitle: "Home-Visit Physiotherapist",
      },
      potentialAction: {
        "@type": "ReserveAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: "https://homefitphysiotheraphy.vercel.app/book",
          inLanguage: "en-US",
          actionPlatform: [
            "http://schema.org/DesktopWebPlatform",
            "http://schema.org/MobileWebPlatform",
          ],
        },
        result: {
          "@type": "MedicalReservation",
          name: "Book Home-Visit Physiotherapy",
        },
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://homefitphysiotheraphy.vercel.app/#website",
      url: "https://homefitphysiotheraphy.vercel.app",
      name: "HomeFit Physiotherapy",
      description: "Expert Physiotherapy. Comfort of Home. Home-visit physiotherapy in East Bengaluru.",
      publisher: {
        "@id": "https://homefitphysiotheraphy.vercel.app/#clinic"
      },
      hasPart: [
        {
          "@type": "SiteNavigationElement",
          name: "Our Services",
          description: "Explore home-visit conditions we treat and portable physiotherapy modalities",
          url: "https://homefitphysiotheraphy.vercel.app/services"
        },
        {
          "@type": "SiteNavigationElement",
          name: "Book Home Visit",
          description: "Schedule your 1-on-1 home-visit physiotherapy session online",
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
          name: "Our Specialists",
          description: "Meet Dr. Sourav (PT) and Dr. Anand (PT), home-visit physiotherapy specialists",
          url: "https://homefitphysiotheraphy.vercel.app/team"
        },
        {
          "@type": "SiteNavigationElement",
          name: "Patient Reviews",
          description: "Read verified 5-star Google patient reviews for HomeFit Physiotherapy",
          url: "https://homefitphysiotheraphy.vercel.app/testimonials"
        },
        {
          "@type": "SiteNavigationElement",
          name: "Serviceable Locations",
          description: "Home-visit coverage across Varthur, Hoodi, Whitefield, Panathur, Immadihalli, and Balagere",
          url: "https://homefitphysiotheraphy.vercel.app/locate-us"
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
