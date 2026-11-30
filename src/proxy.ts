export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  // `/code`, `/email` and `/api` are not localized.
  matcher: "/((?!api|code|email|_next|.*\\..*).*)",
};
