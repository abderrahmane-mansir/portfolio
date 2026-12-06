import type { Metadata } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://abderrahmane-mansir.vercel.app";

export const siteConfig = {
  name: "Abderrahmane Mansir",
  description:
    "AI Engineer designing workflows and building intelligent systems.",
  url: siteUrl,
  authors: [
    {
      name: "Abderrahmane Mansir",
      url: "https://github.com/abderrahmane-mansir",
    },
  ],
  keywords: [
    "Abderrahmane Mansir",
    "AI Engineer",
    "Intelligent Systems",
    "Agentic Workflows",
    "Machine Learning",
    "Next.js",
    "TypeScript",
  ],
} as const;

export const baseMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [...siteConfig.authors],
  creator: siteConfig.name,
  publisher: siteConfig.name,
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
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
  manifest: "/site.webmanifest",
};

export function createMetadata({
  title,
  description,
  path = "/",
  image,
  noIndex = false,
}: {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const url = `${siteConfig.url}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: title ?? siteConfig.name,
      description: description ?? siteConfig.description,
      url,
      ...(image && {
        images: [
          {
            url: image,
            width: 1200,
            height: 630,
            alt: title ?? siteConfig.name,
          },
        ],
      }),
    },
    twitter: {
      title: title ?? siteConfig.name,
      description: description ?? siteConfig.description,
      ...(image && { images: [image] }),
    },
    ...(noIndex && {
      robots: {
        index: false,
        follow: false,
      },
    }),
  };
}
