import type { Metadata } from "next";

import WalletPageClient from "../../components/marketplace/WalletPageClient";

export const metadata: Metadata = {
  title: "Wallet | D2JPS",
  description:
    "Gestiona tu saldo, fondos retenidos y movimientos del marketplace.",
};

export default function WalletPage() {
  return <WalletPageClient />;
}