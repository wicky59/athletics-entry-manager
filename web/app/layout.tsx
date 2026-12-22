
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";

import Sidebar from "../components/Sidebar";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Athletics Entry Manager",
  description: "陸上競技部の選手・大会・エントリー管理システム",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="flex min-h-screen">
          <Suspense
            fallback={
              <aside className="min-h-screen w-52 shrink-0 bg-slate-200 p-4" />
            }
          >
            <Sidebar />
          </Suspense>

          <div className="min-w-0 flex-1">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
