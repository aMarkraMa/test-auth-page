import { getHTMLTextDir } from "intlayer";
import type { NextLayoutIntlayer } from "next-intlayer";
import { IntlayerProvider } from "next-intlayer/server";
import { Inter } from "next/font/google";
import { QueryProvider } from "@/components/providers/query-provider";

export { generateStaticParams } from "next-intlayer";

// `<html lang>` needs the locale param, so this layout cannot sit behind `<Suspense>`.
export const instant = false;

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const LocaleLayout: NextLayoutIntlayer = async ({ children, params }) => {
  const { locale } = await params;

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)} className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <IntlayerProvider locale={locale}>
          <QueryProvider>{children}</QueryProvider>
        </IntlayerProvider>
      </body>
    </html>
  );
};

export default LocaleLayout;
