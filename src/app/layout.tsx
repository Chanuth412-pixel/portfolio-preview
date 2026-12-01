import type { Metadata } from "next";
import "@fontsource-variable/geist/wght.css";
import "@fontsource/geist-mono/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import { portfolio } from "@/content/portfolio";
import { themeBootstrap } from "@/content/theme";
import "./globals.css";

const title = portfolio.identity.name
  ? `${portfolio.identity.name} · Engineering Portfolio`
  : "Engineering Portfolio · Software Engineer";

export const metadata: Metadata = {
  title,
  description: portfolio.hero.description,
  openGraph: { title, description: portfolio.hero.description, type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body>{children}</body>
    </html>
  );
}
