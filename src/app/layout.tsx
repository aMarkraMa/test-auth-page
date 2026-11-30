import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stolos",
  description: "Stolos",
};

// `<html>` is rendered by `[locale]/layout.tsx` so that its `lang` follows the URL.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return children;
}
