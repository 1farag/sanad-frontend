import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SANAD | AI Operating System",
  description: "The AI Operating System for SMEs in Saudi Arabia",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-background text-text-primary selection:bg-accent-500 selection:text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}