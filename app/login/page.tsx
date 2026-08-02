import type { Metadata } from "next";
import { Suspense } from "react";

import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar sesión | D2JPS",
  description:
    "Accede a tu cuenta del marketplace gamer D2JPS.",
};

function LoginLoading() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#05060a",
        color: "#ffffff",
        fontFamily: "inherit",
      }}
    >
      <p>Cargando inicio de sesión...</p>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <AuthLayout type="login">
        <LoginForm />
      </AuthLayout>
    </Suspense>
  );
}