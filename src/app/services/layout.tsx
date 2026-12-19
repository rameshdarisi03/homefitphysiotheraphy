import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions & Home-Visit Treatment Approach",
  description:
    "Explore the 11 conditions treated and portable home-visit therapies (TENS, IFT & Ultrasound, Dry Needling, Cupping, Manual Therapy, Myofascial Release) by HomeFit Physiotherapy in East Bengaluru.",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/services",
  },
  openGraph: {
    title: "Home-Visit Physiotherapy Services | HomeFit Physiotherapy",
    description:
      "Personalized 1-on-1 home-visit physiotherapy across Whitefield, Varthur, Channasandra, Nagondanahalli, Hope Farm Circle, ITPL, and Hoodi.",
    url: "https://homefitphysiotheraphy.vercel.app/services",
  },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
