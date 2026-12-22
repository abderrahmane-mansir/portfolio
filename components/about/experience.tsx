import { AnimatedList } from "./animated-list";
import { OrganizationLogo } from "./organization-logo";

const ENTRIES = [
    {
    label: "FireLirn",
    title: "AI Engineer",
    period: "May 2025 – Aug 2026",
    summary:
      "I worked as an AI Engineer at FireLirn, where I contributed to the development of AI-powered platform for E-Learning with AI integration. I was responsible for implementing machine learning algorithms, optimizing data processing pipelines, and collaborating with cross-functional teams to enhance the platform's AI capabilities.",
    logo: <OrganizationLogo file="firelirn.jpg" />,
    link: {
      href: "https://firelirn.com/",
      label: "Visit FireLirn",
    },
  },
  {
    label: "Neora AI",
    title: "AI Engineer",
    period: "Nov 2025 – Apr 2026",
    summary:
      "I helped build Mojib, a WhatsApp booking assistant. I created a Darija–English dataset for retrieval-augmented generation (RAG) and tested the assistant across 1,000 cases. The assistant achieved 92% accuracy on that test set.",
    logo: <OrganizationLogo file="neora.png" />,
    link: {
      href: "https://www.neora-solution.online/en/",
      label: "Visit Neora Solutions",
    },
  },
  {
    label: "ARISTELLAS1",
    title: "Web Development and Graphic Design Intern",
    period: "May – Sep 2025",
    summary:
      "I helped redesign the company’s visual identity and website to make it easier for visitors to reach the sales team.",
    logo: <OrganizationLogo file="aristellas1.svg" />,
    link: {
      href: "https://www.linkedin.com/in/aristellas1/",
      label: "View ARISTELLAS1 on LinkedIn",
    },
  },
  {
    label: "ROOD Media",
    title: "Multimedia Development and Digital Creation Intern",
    period: "2023 – 2024",
    summary:
      "Across two internships, I worked with the team to produce visual designs and digital content for clients and marketing campaigns.",
    logo: <OrganizationLogo file="rood.png" />,
    link: { href: "https://roodmedia.ma/agency", label: "Visit ROOD Media" },
  },
];

export function Experience() {
  return <AnimatedList heading="Experience" items={ENTRIES} />;
}
