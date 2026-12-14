import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit, Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

import HeaderWrapper from "@/components/layout/HeaderWrapper";
import Footer from "@/components/layout/Footer";
import { QueryProvider } from "@/components/providers/query-provider";
import { Toaster, toast } from 'sonner'


const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

const outfitFont = Outfit({

  subsets: ["latin"],
  weight: "400"
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meetme",
  description: "meeetme is a ai learning platform to comnnect with other learners in the community",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={cn("h-full", "antialiased", outfitFont.className, "font-sans", inter.variable)}
      >
        <body className="min-h-full flex flex-col">
          <QueryProvider>
            <HeaderWrapper />
            {children}
            <Footer />
          </QueryProvider>
          <Toaster/>
        </body>
      </html>
    </ClerkProvider>

  );
}
