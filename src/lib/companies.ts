import { CompanyStatus } from "@/components/company/company-status";
import type { Sector } from "@/components/sectors/sectors";

export type CompanyLocale = "fr" | "en";

type CompanyRecord = {
  id: string;
  name: string;
  /** Brand colour, used for the logo disc and the large initial behind the card. */
  color: string;
  description: Record<CompanyLocale, string>;
  sectors: Sector[];
  status: CompanyStatus;
};

/** What `/api/companies` returns: the description is already in the requested language. */
export type Company = Omit<CompanyRecord, "description"> & { description: string };

const COMPANIES: CompanyRecord[] = [
  {
    id: "doctolib",
    name: "Doctolib",
    color: "#107ACA",
    description: {
      fr: "Plateforme numérique facilitant la prise de rendez-vous médicaux et la gestion des consultations",
      en: "Digital platform that makes booking medical appointments and managing consultations easy",
    },
    sectors: ["HEALTHCARE", "SOFTWARE", "ARTIFICIAL_INTELLIGENCE"],
    status: CompanyStatus.ACTIVE,
  },
  {
    id: "mistral-ai",
    name: "Mistral AI",
    color: "#FA520F",
    description: {
      fr: "Laboratoire européen qui conçoit des modèles de langage ouverts et performants",
      en: "European lab building open, high-performance language models",
    },
    sectors: ["ARTIFICIAL_INTELLIGENCE", "SOFTWARE"],
    status: CompanyStatus.ACTIVE,
  },
  {
    id: "blablacar",
    name: "BlaBlaCar",
    color: "#00AFF5",
    description: {
      fr: "Réseau de covoiturage et de bus qui relie les voyageurs partout en Europe",
      en: "Carpooling and bus network connecting travellers across Europe",
    },
    sectors: ["TRANSPORT", "SOCIAL"],
    status: CompanyStatus.ACTIVE,
  },
  {
    id: "back-market",
    name: "Back Market",
    color: "#3CC48A",
    description: {
      fr: "Place de marché d’appareils électroniques reconditionnés et garantis",
      en: "Marketplace for refurbished electronics that come with a warranty",
    },
    sectors: ["CONSUMER_GOODS", "ECOLOGY", "DISTRIBUTION"],
    status: CompanyStatus.ACTIVE,
  },
  {
    id: "captain-train",
    name: "Captain Train",
    color: "#2E9BC6",
    description: {
      fr: "Application de réservation de billets de train, rachetée par Trainline en 2016",
      en: "Train ticket booking app, bought by Trainline in 2016",
    },
    sectors: ["TRANSPORT", "SOFTWARE"],
    status: CompanyStatus.ACQUIRED,
  },
  {
    id: "zenly",
    name: "Zenly",
    color: "#9B6CFF",
    description: {
      fr: "Carte sociale pour partager sa position avec ses amis, fermée en 2023",
      en: "Social map for sharing your location with friends, shut down in 2023",
    },
    sectors: ["SOCIAL", "COMMUNICATIONS"],
    status: CompanyStatus.CLOSED,
  },
  {
    id: "qonto",
    name: "Qonto",
    color: "#7A6CF5",
    description: {
      fr: "Néobanque en ligne pour la gestion financière des PME et des indépendants",
      en: "Online business bank for small companies and freelancers",
    },
    sectors: ["FINANCE", "SOFTWARE"],
    status: CompanyStatus.ACTIVE,
  },
  {
    id: "sigfox",
    name: "Sigfox",
    color: "#A13CD1",
    description: {
      fr: "Réseau bas débit dédié aux objets connectés, repris par UnaBiz en 2022",
      en: "Low-power network for connected devices, taken over by UnaBiz in 2022",
    },
    sectors: ["TELECOMMUNICATIONS", "NEW_TECHNOLOGIES"],
    status: CompanyStatus.ACQUIRED,
  },
  {
    id: "exotec",
    name: "Exotec",
    color: "#E8463A",
    description: {
      fr: "Robots et logiciels qui automatisent les entrepôts logistiques",
      en: "Robots and software that automate logistics warehouses",
    },
    sectors: ["INDUSTRY", "NEW_TECHNOLOGIES", "TRANSPORT"],
    status: CompanyStatus.ACTIVE,
  },
  {
    id: "fixalo",
    name: "Fixalo",
    color: "#F2B705",
    description: {
      fr: "Réseau de boutiques de réparation de smartphones, aujourd’hui en sommeil",
      en: "Chain of smartphone repair shops, now dormant",
    },
    sectors: ["SERVICES", "CONSUMER_GOODS"],
    status: CompanyStatus.INACTIVE,
  },
];

export const isCompanyLocale = (value: string | null): value is CompanyLocale => value === "fr" || value === "en";

export const getCompanies = (locale: CompanyLocale): Company[] =>
  COMPANIES.map(({ description, ...company }) => ({ ...company, description: description[locale] }));
