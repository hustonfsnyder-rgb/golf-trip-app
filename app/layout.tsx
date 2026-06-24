import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/Toaster"; // we'll create a minimal one

export const metadata: Metadata = {
  title: "Timmy's Golf Getaway",
  description: "Offline PWA for tracking Timmy's Golf Getaway scores, teams, CTPs and money",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "Timmy's Golf Getaway",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100 text-slate-900">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
