import type { Metadata } from "next";

import SellPageClient from "@/components/marketplace/SellPageClient";

export const metadata: Metadata = {
  title: "Vender | D2JPS",
  description:
    "Publica objetos, monedas y servicios dentro del marketplace gamer.",
};

export default function SellPage() {
  return <SellPageClient />;
}