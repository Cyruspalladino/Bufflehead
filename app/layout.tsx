import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import Nav from "./components/Nav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bufflehead",
  description: "Plan gym visits, view equipment, and track floor layouts.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col font-sans">
        <Nav />
        {children}
        <footer className="border-t border-neutral-200 px-6 py-5 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
          <Link
            href="/about"
            className="transition-colors hover:text-neutral-900 hover:underline dark:hover:text-white"
          >
            About
          </Link>
        </footer>
      </body>
    </html>
  );
}
