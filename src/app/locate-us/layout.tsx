import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Serviceable Locations | East Bengaluru",
  description:
    "HomeFit Physiotherapy provides doorstep home-visit physiotherapy across Whitefield, Varthur, Channasandra, Nagondanahalli, Hope Farm Circle, ITPL, and Hoodi.",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/locate-us",
  },
  openGraph: {
    title: "Serviceable Locations | HomeFit Physiotherapy",
    description:
      "1-on-1 home-visit physiotherapy across Whitefield, Varthur, Channasandra, Nagondanahalli, Hope Farm Circle, ITPL, and Hoodi.",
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
