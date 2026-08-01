import type { Metadata } from "next";

import MessagesPageClient from "../../components/marketplace/MessagesPageClient";

export const metadata: Metadata = {
  title: "Mensajes | D2JPS",
  description:
    "Conversa con compradores y vendedores sobre tus operaciones.",
};

export default function MessagesPage() {
  return <MessagesPageClient />;
}