import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { person, seo, siteUrl } from "@/content/site";
import { preloadScript } from "@/lib/theme-script";
import { AppProviders } from "@/components/providers/AppProviders";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap", preload: false });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: seo.title, template: `%s — ${person.name}` },
  description: seo.description,
  keywords: seo.keywords,
  authors: [{ name: person.name, url: siteUrl }],
  creator: person.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: person.name,
    title: seo.title,
    description: seo.description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c0d0f" },
    { media: "(prefers-color-scheme: light)", color: "#f3f0ea" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  alternateName: person.shortName,
  jobTitle: `${person.title} — ${person.subtitle}`,
  url: siteUrl,
  image: `${siteUrl}/images/riyan-portrait-1000.webp`,
  email: `mailto:${person.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
  knowsLanguage: person.languages,
  alumniOf: { "@type": "CollegeOrUniversity", name: "Daffodil International University" },
  worksFor: { "@type": "Organization", name: "CSE-Tech" },
  sameAs: [person.social.linkedin, person.social.github, "https://diunotes.com", "https://folio.gmriyan.me"],
  knowsAbout: [
    "Java",
    "Spring Boot",
    "Spring Security",
    "React",
    "PostgreSQL",
    "MySQL",
    "REST APIs",
    "Model Context Protocol",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${instrument.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preloadScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="min-h-dvh">
        <a href="#main" className="skip-link rounded-full bg-accent px-4 py-2 font-mono text-sm text-accent-fg">
          Skip to content
        </a>
        <AppProviders>{children}</AppProviders>
        <div aria-hidden="true" className="film-grain" />
      </body>
    </html>
  );
}
