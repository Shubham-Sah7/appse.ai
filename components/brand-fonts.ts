import { Funnel_Display, Plus_Jakarta_Sans } from "next/font/google";

const display = Funnel_Display({ variable: "--font-funnel", subsets: ["latin"], display: "swap" });
const body = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });

/** Brief fonts, used by the case study and design system pages only. */
export const brandFonts = `${display.variable} ${body.variable}`;
