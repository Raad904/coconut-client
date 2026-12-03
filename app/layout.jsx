import { Cormorant_Garamond, Parisienne, Figtree } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: "500", variable: "--f-serif", display: "swap" });
const script = Parisienne({ subsets: ["latin"], weight: "400", variable: "--f-script", display: "swap" });
const sans = Figtree({ subsets: ["latin"], weight: ["500", "600"], variable: "--f-sans", display: "swap" });

export const metadata = { title: "KALAPA Coconut Kaya", description: "Artisanal coconut jam, stirred for four slow hours." };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${script.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
