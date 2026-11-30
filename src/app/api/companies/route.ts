import { type NextRequest, NextResponse } from "next/server";
import { getCompanies, isCompanyLocale } from "@/lib/companies";

/** Companies shown on the fleet cards behind the auth screens. `?locale=fr|en`, French by default. */
export const GET = (request: NextRequest) => {
  const locale = request.nextUrl.searchParams.get("locale");
  return NextResponse.json(getCompanies(isCompanyLocale(locale) ? locale : "fr"));
};
