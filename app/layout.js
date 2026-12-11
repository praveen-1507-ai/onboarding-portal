
import Head from "next/head";
import {
  Inter,
  Sora,
  Space_Grotesk,
  Manrope,
  Outfit,
  Plus_Jakarta_Sans,
  Rubik,
  Syne,
  JetBrains_Mono,
  Lexend,
  DM_Sans,
} from "next/font/google";

import "./globals.css";
import "./premium.css";

import { Toaster } from "@/components/ui/sonner";
import AuroraBackground from "@/components/premium/background";
import ButtonPainter from "@/components/premium/button-painter";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

/* Button fonts */
const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const mono = JetBrains_Mono({
  variable: "--font-mono-fx",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const dmsans = DM_Sans({
  variable: "--font-dmsans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const fontVars = [
  inter,
  sora,
  grotesk,
  manrope,
  outfit,
  jakarta,
  rubik,
  syne,
  mono,
  lexend,
  dmsans,
]
  .map((f) => f.variable)
  .join(" ");

export const metadata = {
  title: {
    default: "Employee360 - HR Management Portal",
    template: "%s | Employee360",
  },
  description:
    "Employee onboarding and offboarding management system for HR, IT and managers.",

  verification: {
    google: "uMH8DjBtTQlSQIzD4DWv6MtFYXQVr-IAb0BOyQDB4fs",
  },
};

export const viewport = {
  themeColor: "#050506",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${fontVars}`}>
  <head>
    <meta
      name="google-site-verification"
      content="uMH8DjBtTQlSQIzD4DWv6MtFYXQVr-IAb0BOyQDB4fs"
    />
  </head>
  <body className="antialiased">
        <AuroraBackground />
        {children}
        <ButtonPainter />
        <Toaster richColors theme="dark" />
      </body>
    </html>
  );
}
