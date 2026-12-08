import { siteConfig } from "@/lib/metadata";

export function getPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.url}/#person`,
    name: siteConfig.name,
    givenName: "Abderrahmane",
    familyName: "MANSIR",
    alternateName: ["MANSIR", "Abderrahmane Mansir", "Mansir"],
    jobTitle: siteConfig.role,
    description: siteConfig.description,
    url: siteConfig.url,
    email: `mailto:${siteConfig.email}`,
    image: `${siteConfig.url}${siteConfig.image}`,
    sameAs: [...siteConfig.sameAs],
    knowsAbout: [
      "Artificial Intelligence",
      "Agentic Workflows",
      "LLM Orchestration",
      "Retrieval-Augmented Generation",
      "Machine Learning",
      "Software Engineering",
      "Next.js",
      "TypeScript",
      "Python",
    ],
  };
}

export function getWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    name: siteConfig.name,
    alternateName: ["MANSIR", "Abderrahmane Mansir Portfolio"],
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: "en-US",
    publisher: {
      "@id": `${siteConfig.url}/#person`,
    },
  };
}

export function getProfilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteConfig.url}/about#profile`,
    url: `${siteConfig.url}/about`,
    name: `About ${siteConfig.name}`,
    mainEntity: {
      "@id": `${siteConfig.url}/#person`,
    },
  };
}
