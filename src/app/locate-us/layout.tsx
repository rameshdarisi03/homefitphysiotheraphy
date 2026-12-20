import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Serviceable Locations | East Bengaluru",
  description:
    "HomeFit Physiotherapy provides doorstep home-visit physiotherapy across Varthur, Hoodi, Whitefield, Panathur, Immadihalli, and Balagere.",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/locate-us",
  },
  openGraph: {
    title: "Serviceable Locations | HomeFit Physiotherapy",
    description:
      "1-on-1 home-visit physiotherapy across Varthur, Hoodi, Whitefield, Panathur, Immadihalli, and Balagere.",
    url: "https://homefitphysiotheraphy.vercel.app/locate-us",
  },
};

export default function LocateUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
