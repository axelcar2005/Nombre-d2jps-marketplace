import type { Metadata } from "next";

import FavoritesPageClient from "../../components/marketplace/FavoritesPageClient";

export const metadata: Metadata = {
  title: "Favoritos | D2JPS",
  description:
    "Consulta los productos que guardaste en el marketplace.",
};

export default function FavoritesPage() {
  return <FavoritesPageClient />;
}