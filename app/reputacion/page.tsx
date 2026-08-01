import type { Metadata } from "next";

import ReputationPageClient from "../../components/marketplace/ReputationPageClient";

export const metadata: Metadata = {
  title: "Reputación | D2JPS",
  description:
    "Consulta valoraciones, operaciones completadas y reputación dentro del marketplace.",
};

export default function ReputationPage() {
  return <ReputationPageClient />;
}