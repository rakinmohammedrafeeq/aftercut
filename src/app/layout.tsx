import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AfterCut — AI Release Studio",
  description:
    "One idea. A complete release campaign. Transform a film or song concept into strategic creative directions and a ready-to-publish release kit.",
  applicationName: "AfterCut",
  authors: [{ name: "AfterCut" }],
  openGraph: {
    title: "AfterCut — AI Release Studio",
    description:
      "One idea. A complete release campaign. Compare creative directions before generating your film or music release kit.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D0D0C",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-canvas text-ink selection:bg-accent/30 selection:text-ink">
        {children}
      </body>
    </html>
  );
}
