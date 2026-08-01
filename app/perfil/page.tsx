import type { Metadata } from "next";

import ProfilePageClient from "../../components/marketplace/ProfilePageClient";

export const metadata: Metadata = {
  title: "Perfil | D2JPS",
  description:
    "Consulta y administra tu perfil dentro del marketplace.",
};

export default function ProfilePage() {
  return <ProfilePageClient />;
}