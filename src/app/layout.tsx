import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { Providers } from "@/components/providers/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SITE_URL, site } from "@/content/site";
import { personJsonLd } from "@/lib/json-ld";
import "./globals.css";

const display = localFont({
  src: "../fonts/display.woff2",
  variable: "--font-display",
  weight: "100 900",
  display: "swap",
  // Archivo is variable in width too; declaring the range lets font-stretch pick the expanded cut.
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const sans = localFont({
  src: "../fonts/sans.woff2",
  variable: "--font-sans",
  weight: "400 700",
  display: "swap",
});

const hand = localFont({
  src: "../fonts/hand.woff2",
  variable: "--font-hand",
  weight: "400 700",
  display: "swap",
  preload: false,
});

const mono = localFont({
  src: "../fonts/mono.woff2",
  variable: "--font-mono",
  weight: "100 800",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name} | ${site.role}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: SITE_URL }],
  creator: site.name,
  keywords: [
    "Mohammed Bentalb",
    "full-stack developer Morocco",
    "AI developer",
    "Laravel developer",
    "Symfony",
    "microservices",
    "RabbitMQ",
    "React developer",
    "YOLOv8",
    "MLOps",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: "/",
    siteName: site.name,
    title: `${site.name} | ${site.role}`,
    description: site.description,
    firstName: "Mohammed",
    lastName: "Bentalb",
    images: [{ url: "/og/home.png", width: 1200, height: 630, alt: `${site.name}, ${site.role}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | ${site.role}`,
    description: site.description,
    images: ["/og/home.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1ece4" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0b0c" },
  ],
  colorScheme: "light dark",
};

const TRANSITION_BOOT = `(function(){try{var h=document.documentElement,s=sessionStorage;if(matchMedia("(prefers-reduced-motion: reduce)").matches){s.removeItem("curtain");return}if(s.getItem("curtain")==="1"){h.dataset.curtain="cover";h.dataset.transitioning="true";s.removeItem("curtain")}else if(!s.getItem("preloaded")){h.dataset.preload="run"}}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable}`}>
      <head>
        {/* Runs before first paint: decides whether this page load shows the preloader or arrives under the curtain. */}
        <script dangerouslySetInnerHTML={{ __html: TRANSITION_BOOT }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <Providers>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
