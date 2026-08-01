import type { Metadata } from "next";

import MarketPageClient from "@/components/marketplace/MarketPageClient";

export const metadata: Metadata = {
  title: "Mercado | D2JPS",
  description:
    "Explora objetos, monedas y servicios publicados por jugadores.",
};

type MarketPageProps = {
  searchParams: Promise<{
    juego?: string | string[];
  }>;
};

export default async function MarketPage({
  searchParams,
}: MarketPageProps) {
  const resolvedSearchParams =
    await searchParams;

  const requestedGame =
    Array.isArray(
      resolvedSearchParams.juego,
    )
      ? resolvedSearchParams.juego[0]
      : resolvedSearchParams.juego;

  return (
    <MarketPageClient
      initialGame={
        requestedGame ?? "Todos"
      }
    />
  );
}