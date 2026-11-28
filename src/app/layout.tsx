import type { Metadata } from "next";
import { Dela_Gothic_One, Archivo, Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["400", "500", "600", "700", "800"],
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: ["500", "600", "700"],
});

const delaGothic = Dela_Gothic_One({
  subsets: ["latin"],
  variable: "--font-dela",
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Codekala Cafe | Pour The Spiral",
  description:
    "Artisan specialty coffee, scroll-scrubbed extraction stories, and handcrafted cafe menu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${archivo.variable} ${delaGothic.variable}`}
    >
      <body className="font-[family-name:var(--font-outfit)] antialiased selection:bg-[#E86A24] selection:text-[#F7EFE2]">
        {children}
      </body>
    </html>
  );
}