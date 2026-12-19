import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Specialists | HomeFit Physiotherapy",
  description:
    "Meet Dr. Sourav (PT) and Dr. Anand (PT) at HomeFit Physiotherapy, providing 1-on-1 home-visit physiotherapy across East Bengaluru.",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/team",
  },
  openGraph: {
    title: "Our Specialists | HomeFit Physiotherapy",
    description:
      "Home-visit physiotherapists specializing in manual therapy, dry needling, cupping, post-surgical rehab, and pain management.",
    url: "https://homefitphysiotheraphy.vercel.app/team",
  },
};

export default function TeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
