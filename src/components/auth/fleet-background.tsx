"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intlayer";
import { CompanyCard } from "@/components/company/company-card";
import type { Company } from "@/lib/companies";
import { cn } from "@/lib/utils";

/** Card positions around the centred auth card; cards are sized in rem and peek in from the edges. */
const PLACEMENTS = [
  "top-[5%] left-[10%] rotate-0 opacity-40",
  "top-[7%] right-[-6%] rotate-0 opacity-35",
  "top-[37%] left-[-4%] rotate-0 opacity-30",
  "top-[43%] right-[-8%] rotate-0 opacity-30",
  "bottom-[6%] left-[3%] rotate-0 opacity-35",
  "bottom-[8%] right-[2%] rotate-0 opacity-30",
  "top-[63%] left-[16%] rotate-0 opacity-20 blur-[1px]",
  "top-[21%] right-[20%] rotate-0 opacity-15 blur-[2px]",
] as const;

const fetchCompanies = async (locale: string): Promise<Company[]> => {
  const response = await fetch(`/api/companies?locale=${encodeURIComponent(locale)}`);
  if (!response.ok) throw new Error(`GET /api/companies failed: ${response.status}`);
  return response.json();
};

/** Decorative fleet of company cards behind the auth screens; the content comes from `/api/companies`. */
export function FleetBackground({ className }: { className?: string }) {
  const { locale } = useLocale();
  const { data: companies = [] } = useQuery({
    queryKey: ["companies", locale],
    queryFn: () => fetchCompanies(locale),
  });

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="absolute top-[-7rem] left-1/2 h-[15.5rem] w-[48rem] -translate-x-1/2 rounded-full bg-primary-400/70 blur-[160px]" />
      <div className="absolute bottom-[-10rem] left-1/2 h-[22rem] w-[48rem] -translate-x-1/2 rounded-full bg-primary-400/50 blur-[180px]" />
      {companies.slice(0, PLACEMENTS.length).map((company, index) => (
        <CompanyCard
          key={company.id}
          company={company}
          className={cn("absolute select-none", PLACEMENTS[index])}
        />
      ))}
    </div>
  );
}
