import type { Metadata } from "next";

import GamesPageClient from "../../components/marketplace/GamesPageClient";

export const metadata: Metadata = {
  title: "Juegos | D2JPS",
  description:
    "Explora los videojuegos y mercados disponibles en D2JPS.",
};

export default function GamesPage() {
  return <GamesPageClient />;
}