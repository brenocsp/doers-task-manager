import type { Metadata } from "next";
import { Geist, Spectral } from "next/font/google";
import { AppFooter, AppHeader } from "@/components/app-header";
import { DemoBanner } from "@/components/demo-banner";
import { Toaster } from "@/components/ui/sonner";
import { TRPCReactProvider } from "@/trpc/react";
import "./globals.css";

// Fonts from the design system (§3). next/font serves them from our own domain at run time.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const spectral = Spectral({
  variable: "--font-spectral",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: { default: "Doers", template: "%s · Doers" },
  description: "A small task manager built with Next.js 15 and tRPC.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${spectral.variable}`}>
      <body className="min-h-dvh">
        <TRPCReactProvider>
          <AppHeader />
          {/* Vercel sets VERCEL=1 in its build and runtime (ADR-006). */}
          <DemoBanner visible={process.env.VERCEL === "1"} />
          <main className="mx-auto max-w-[720px] px-4 pt-6 pb-10 md:max-w-[784px] md:px-8 md:pt-10">
            {children}
          </main>
          <AppFooter />
          <Toaster />
        </TRPCReactProvider>
      </body>
    </html>
  );
}
