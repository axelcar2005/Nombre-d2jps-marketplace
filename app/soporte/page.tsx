import type { Metadata } from "next";

import SupportPageClient from "../../components/marketplace/SupportPageClient";

export const metadata: Metadata = {
  title: "Soporte | D2JPS",
  description:
    "Centro de ayuda, preguntas frecuentes y seguimiento de solicitudes.",
};

export default function SupportPage() {
  return <SupportPageClient />;
}