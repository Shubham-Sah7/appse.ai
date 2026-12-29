import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
// import { ViewSwitcher } from "@/components/ViewSwitcher";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Workflows · appse ai",
  description:
    "Explore, organize, and manage automation workflows with structured Department and Process tags in Appse AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-[#0F172A] antialiased selection:bg-[#4C5AFF]/15 selection:text-[#124ACC]">
        {/* Hidden for now. To bring it back, uncomment this and the import, and set --switcher-h to 44px in globals.css. */}
        {/* <ViewSwitcher /> */}
        {children}
      </body>
    </html>
  );
}
