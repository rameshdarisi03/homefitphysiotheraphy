import { MetadataRoute } from "next";
import { HOME_TREATMENTS } from "@/data/homeTreatments";
import { SERVICE_AREAS } from "@/data/serviceAreas";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://homefitphysiotheraphy.vercel.app";
  const now = new Date();

  const treatmentRoutes: MetadataRoute.Sitemap = HOME_TREATMENTS.map((t) => ({
    url: `${baseUrl}/treatments/${t.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const areaRoutes: MetadataRoute.Sitemap = SERVICE_AREAS.map((a) => ({
    url: `${baseUrl}/areas/${a.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  return [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/book`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...areaRoutes,
    ...treatmentRoutes,
    {
      url: `${baseUrl}/testimonials`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/patienthub/login`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
