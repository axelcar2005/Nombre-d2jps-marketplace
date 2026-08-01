import type { Metadata } from "next";

import TransactionsPageClient from "@/components/marketplace/TransactionsPageClient";

export const metadata: Metadata = {
  title: "Transacciones | D2JPS",
  description:
    "Gestiona compras, ventas, entregas y disputas del marketplace.",
};

export default function TransactionsPage() {
  return <TransactionsPageClient />;
}