import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Urgent Home-Visit Physiotherapy Care",
  description:
    "Immediate guidance and home-visit physiotherapy care for acute sprains, sudden muscle spasms, and severe neck or back pain from HomeFit Physiotherapy.",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/emergency",
  },
};

export default function EmergencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
