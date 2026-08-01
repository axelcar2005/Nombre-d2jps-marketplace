import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";
import "./visual-upgrade.css";
import "./polish.css";
import "./microinteractions.css";
import "./interactions.css";
import "./product-page.css";
import "./market-page.css";
import "./sell-page.css";
import "./transactions-page.css";
import "./games-page.css";
import "./wallet-page.css";
import "./platform-header.css";
import "./favorites-page.css";
import "./messages-page.css";
import "./reputation-page.css";
import "./support-page.css";
import "./profile-page.css";
import "./auth-page.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "D2JPS | Marketplace Gamer",
  description:
    "Compra y vende objetos digitales dentro de tus videojuegos favoritos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={inter.variable}
    >
      <body>{children}</body>
    </html>
  );
}