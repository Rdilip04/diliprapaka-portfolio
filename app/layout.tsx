import type { Metadata } from "next";
import { Instrument_Sans, Martian_Mono } from "next/font/google";
import localFont from "next/font/local";
import { FRESH_START } from "@/lib/fresh-start";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = Instrument_Sans({
  variable: "--font-sans-src",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
  display: "swap",
});

const mono = Martian_Mono({
  variable: "--font-mono-src",
  subsets: ["latin"],
  display: "swap",
});

// Boldonse, for everything painted or printed. It is drawn very large on its
// em, so it is scaled to sit in the same space as the text around it. It has one
// weight: the range stops the browser faking a bolder one.
const poster = localFont({
  src: "./fonts/boldonse.woff2",
  variable: "--font-poster-src",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "size-adjust", value: "58%" },
    { prop: "ascent-override", value: "167%" },
    { prop: "descent-override", value: "43%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

const DESCRIPTION =
  "A product designer based in the UK who turns hard problems into products people can actually use. Open to junior roles.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Dilip Rapaka, Product Designer", template: "%s · Dilip Rapaka" },
  description: DESCRIPTION,
  authors: [{ name: "Dilip Rapaka" }],
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Dilip Rapaka",
    title: "Dilip Rapaka, Product Designer",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  // Google Search Console checks for this again from time to time, so it has to stay.
  verification: { google: "-0ibKpr6zIEzglh0H23KwRGCMkpa1D3Ix1Oo74enxGA" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${poster.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: FRESH_START }} />
        {children}
      </body>
    </html>
  );
}
