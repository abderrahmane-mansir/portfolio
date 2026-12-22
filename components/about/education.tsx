import { AnimatedList } from "./animated-list";
import { OrganizationLogo } from "./organization-logo";

const ENTRIES = [
  {
    label: "Master’s · FPK",
    title: "Master’s in Information Systems and Artificial Intelligence",
    period: "2025 – Present",
    logo: <OrganizationLogo file="fpk.png" />,
    summary:
      "I’m pursuing my master’s at the Faculté Polydisciplinaire de Khouribga (FPK) in Morocco. I’m looking for a final-year internship in AI/ML engineering or applied AI.",
  },
  {
    label: "1337 Coding School",
    title: "Software Engineering",
    period: "2025 – 2026",
    logo: <OrganizationLogo file="1337.png" />,
    summary:
      "I studied software engineering at 1337 alongside my master’s in Information Systems and AI.",
  },
  {
    label: "Bachelor of Excellence · FPK",
    title: "Bachelor of Excellence in Information Systems and AI",
    period: "2024 – 2025",
    logo: <OrganizationLogo file="fpk.png" />,
    summary:
      "I completed this degree at the Faculté Polydisciplinaire de Khouribga (FPK) in Morocco before continuing into the master’s program.",
  },
  {
    label: "BTS · Multimedia and Web",
    title: "Higher Technician Certificate in Multimedia and Web Conception",
    period: "2022 – 2024",
    logo: <OrganizationLogo file="bts.jpg" />,
    summary:
      "My Brevet de Technicien Supérieur (BTS) focused on multimedia and web design. During this period, I also completed two internships at ROOD Media.",
  },
];
export function Education() {
  return <AnimatedList heading="Education" items={ENTRIES} />;
}
