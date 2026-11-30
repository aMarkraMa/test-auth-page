"use client";

import { useIntlayer } from "next-intlayer";
import { CompanyStatus } from "@/components/company/company-status";
import { SectorTag } from "@/components/sectors/sector-tag";
import type { Company } from "@/lib/companies";
import { cn } from "@/lib/utils";

const statusBadge = (status: CompanyStatus) => {
  if (status === CompanyStatus.CLOSED || status === CompanyStatus.INACTIVE) return "closed";
  if (status === CompanyStatus.ACQUIRED) return "sold";
  return null;
};

type CompanyCardProps = {
  company: Company;
  className?: string;
};

/** Company card of the fleet ("Mode Carte"): logo, name, description, sectors and status badge. */
export function CompanyCard({ company, className }: CompanyCardProps) {
  const content = useIntlayer("company-card");
  const badge = statusBadge(company.status);
  const initial = company.name.charAt(0).toUpperCase();

  return (
    <article
      className={cn(
        "relative flex w-[34.5rem] flex-col gap-s overflow-hidden rounded-m border border-white/5 bg-[#1d1934] px-m py-m",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-6 -left-4 text-[11rem] leading-none font-bold italic opacity-15 blur-[1px] select-none"
        style={{ color: company.color }}
      >
        {initial}
      </span>

      <header className="relative flex items-center gap-sm">
        <span
          className="flex size-[2.125rem] shrink-0 items-center justify-center rounded-full text-ms font-semibold text-white/90 italic"
          style={{ backgroundColor: company.color }}
        >
          {initial}
        </span>
        <h2 className="min-w-0 flex-1 truncate text-ms font-bold text-white/90">{company.name}</h2>
        {badge && (
          <span
            className={cn(
              "shrink-0 rounded-xs px-s py-xs text-xs font-medium",
              badge === "closed" ? "bg-danger-100 text-danger" : "bg-primary-400/30 text-primary-100",
            )}
          >
            {content.status[badge]}
          </span>
        )}
      </header>

      <p className="relative line-clamp-2 max-w-[26rem] text-sx font-light text-white/60">{company.description}</p>

      <ul className="relative flex flex-wrap gap-x-l">
        {company.sectors.map((sector) => (
          <li key={sector}>
            <SectorTag sector={sector} label={content.sectors[sector].value} isMonochrome className="opacity-70" />
          </li>
        ))}
      </ul>
    </article>
  );
}
