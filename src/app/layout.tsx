import type { Metadata } from "next";
import { Bagel_Fat_One, Gochi_Hand, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--font-bagel" });
const hand = Gochi_Hand({ weight: "400", subsets: ["latin"], variable: "--font-gochi" });
const body = Space_Grotesk({ subsets: ["latin"], variable: "--font-space" });

export const metadata: Metadata = {
  title: "Bored Billionaires: swipe to pay a stranger's bill",
  description:
    "You're a billionaire now. Swipe right to pay a stranger's bill, left to be a monster. Fake money, real thank-you notes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${hand.variable} ${body.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
