import type { Metadata } from "next";
import { Cormorant_Garamond, IBM_Plex_Mono, Outfit } from "next/font/google";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AppProviders } from "@/components/providers/AppProviders";
import { listStoreCategories } from "@/lib/medusa";
import { absoluteUrl, SITE } from "@/lib/site";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-display",
  display: "swap",
});

const body = Outfit({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("/")),
  title: {
    default: SITE.fullName,
    template: `%s · ${SITE.name}`,
  },
  description:
    "More than just chocolate — handmade chocolates and natural juices by Courtney Foreman.",
  openGraph: {
    type: "website",
    siteName: SITE.fullName,
    locale: "en_CA",
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await listStoreCategories();

  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="antialiased">
        <AppProviders>
          <SmoothScroll>
            <div className="paper-grain min-h-screen bg-cream">
              <SiteHeader categories={categories} />
              <main id="main">{children}</main>
              <SiteFooter />
            </div>
          </SmoothScroll>
        </AppProviders>
      </body>
    </html>
  );
}
