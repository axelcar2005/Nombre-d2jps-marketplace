import type { Metadata } from "next";

import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar sesión | D2JPS",
  description:
    "Accede a tu cuenta del marketplace gamer D2JPS.",
};

export default function LoginPage() {
  return (
    <AuthLayout type="login">
      <LoginForm />
    </AuthLayout>
  );
}