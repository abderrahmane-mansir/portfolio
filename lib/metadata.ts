import type { Metadata } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://abderrahmane-mansir.vercel.app";

export const siteConfig = {
  name: "Abderrahmane MANSIR",
  shortName: "MANSIR",
  role: "AI Engineer",
  description:
    "Official portfolio of Abderrahmane MANSIR (MANSIR) — AI Engineer designing workflows and building intelligent systems, agentic pipelines, and applied AI software.",
  url: siteUrl,
  email: "mansir.0.abderrahmane@gmail.com",
  image: "/My_Profile.webp",
  sameAs: ["https://github.com/abderrahmane-mansir"],
  authors: [
    {
      name: "Abderrahmane MANSIR",
      url: "https://github.com/abderrahmane-mansir",
    },
  ],
  keywords: [
    "Abderrahmane MANSIR",
    "Abderrahmane Mansir",
    "MANSIR",
    "Mansir AI Engineer",
    "Abderrahmane MANSIR portfolio",
    "AI Engineer",
    "Intelligent Systems",
    "Agentic Workflows",
    "LLM Orchestration",
    "RAG Systems",
    "Machine Learning Engineer",
  ],
} as const;

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const baseMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: `${siteConfig.name} Portfolio`,
  keywords: [...siteConfig.keywords],
  authors: [...siteConfig.authors],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "technology",
  ...(googleVerification && {
    verification: {
      google: googleVerification,
    },
  }),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "profile",
    firstName: "Abderrahmane",
    lastName: "MANSIR",
    username: "abderrahmane-mansir",
    locale: "en_US",
    url: siteConfig.url,
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
  },
  icons: { icon: { url: "/favicon.png", type: "image/png", sizes: "64x64" } },
  manifest: "/site.webmanifest",
};

export function createMetadata({
  title,
  absoluteTitle,
  description,
  path = "/",
  image,
  noIndex = false,
}: {
  title?: string;
  absoluteTitle?: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const url = `${siteConfig.url}${path}`;
  const resolvedTitle =
    absoluteTitle ??
    (title ? `${title} | ${siteConfig.name}` : siteConfig.name);
  const resolvedDescription = description ?? siteConfig.description;
  // The root route gets its hashed image URLs from Next's file conventions.
  // Nested pages define their own metadata and need an explicit image.
  const preview = image ?? (path === "/" ? undefined : "/opengraph-image");
  const images = preview && [
    {
      url: preview,
      width: 1200,
      height: 630,
      alt: image ? resolvedTitle : "Abderrahmane Mansir — AI Engineer",
    },
  ];

  return {
    ...(absoluteTitle
      ? { title: { absolute: absoluteTitle } }
      : title
        ? { title }
        : {}),
    description: resolvedDescription,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url,
      ...(images && { images }),
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      ...(images && { images }),
    },
    ...(noIndex && {
      robots: {
        index: false,
        follow: false,
      },
    }),
  };
}
