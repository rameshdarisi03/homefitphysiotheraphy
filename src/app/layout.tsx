import type { Metadata } from "next";
import { Geist, Geist_Mono, Great_Vibes, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";
import PWAGuardrail from "@/components/PWAGuardrail";
import DynamicManifest from "@/components/DynamicManifest";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://homefitphysiotheraphy.vercel.app"),
  title: {
    default: "HomeFit Physiotherapy | Home-Visit Physiotherapist in Whitefield, Bengaluru",
    template: "%s | HomeFit Physiotherapy",
  },
  description:
    "Personalized home-visit physiotherapy by Dr. Sourav (PT) across Whitefield, Channasandra, Hope Farm Circle, ITPL, Nagondanahalli, and Varthur. Pain relief, post-surgical rehab, TENS, IFT, dry needling, and manual therapy at your doorstep.",
  keywords: [
    "home visit physiotherapist Whitefield",
    "HomeFit Physiotherapy",
    "Dr. Sourav physiotherapist",
    "physiotherapy at home ITPL",
    "home physiotherapy Channasandra",
    "physiotherapist Hope Farm Circle",
    "physiotherapy Nagondanahalli Varthur",
    "dry needling home visit Bangalore",
    "post surgical rehab at home Whitefield",
  ],
  authors: [{ name: "Dr. Sourav (PT)", url: "https://homefitphysiotheraphy.vercel.app" }],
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
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://homefitphysiotheraphy.vercel.app",
    title: "HomeFit Physiotherapy | Home-Visit Physiotherapist in Whitefield, Bengaluru",
    description:
      "Doorstep physiotherapy by Dr. Sourav (PT) serving Whitefield, Channasandra, Hope Farm Circle, ITPL, Nagondanahalli, and Varthur.",
    siteName: "HomeFit Physiotherapy",
    images: [
      {
        url: "/images/hero_physio_session.webp",
        width: 1200,
        height: 630,
        alt: "HomeFit Physiotherapy - Doorstep Physiotherapy Care in Whitefield, Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HomeFit Physiotherapy | Doorstep Physio in Whitefield, Bengaluru",
    description:
      "Personalized home-visit physiotherapy by Dr. Sourav (PT) in Whitefield, ITPL, Varthur, and nearby areas.",
    images: ["/images/hero_physio_session.webp"],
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
      "@id": "https://homefitphysiotheraphy.vercel.app/#practice",
      name: "HomeFit Physiotherapy",
      url: "https://homefitphysiotheraphy.vercel.app",
      image: "https://homefitphysiotheraphy.vercel.app/images/hero_physio_session.webp",
      description:
        "Home-visit physiotherapy and rehabilitation by Dr. Sourav (PT) across Whitefield, Channasandra, Hope Farm Circle, ITPL, Nagondanahalli, and Varthur, Bengaluru.",
      priceRange: "₹₹",
      areaServed: [
        "Whitefield",
        "Channasandra",
        "Hope Farm Circle",
        "ITPL",
        "Nagondanahalli",
        "Varthur",
        "Bengaluru",
      ],
      medicalSpecialty: [
        "Physiotherapy",
        "Orthopedic Rehabilitation",
        "Manual Therapy",
        "Post-Surgical Rehabilitation",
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
      description: "Home-Visit Physiotherapy in Whitefield, Bengaluru",
      publisher: {
        "@id": "https://homefitphysiotheraphy.vercel.app/#practice"
      }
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
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${signatureFont.variable} ${serifFont.variable} h-full antialiased`}
    >
      <head>
        <link rel="manifest" href="/manifest-patient.json" />
        <meta name="theme-color" id="meta-theme-color" content="#0e5e6f" />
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
                var savedTheme = localStorage.getItem('gpc_public_theme') || 'teal';
                document.documentElement.setAttribute('data-theme', savedTheme);

                var isDark = false;
                var savedDark = localStorage.getItem('theme');
                if (savedDark === 'dark') {
                  isDark = true;
                } else if (savedDark === 'light') {
                  isDark = false;
                } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                  isDark = true;
                }

                if (isDark) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }

                var palette = themeColorMap[savedTheme] || themeColorMap.teal;
                var meta = document.getElementById('meta-theme-color');
                if (meta) {
                  meta.setAttribute('content', isDark ? palette.dark : palette.primary);
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <DynamicManifest />
        <PWAGuardrail />
        <Navbar />
        <main className="flex-grow flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
