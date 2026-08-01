import type { Metadata } from "next";

import AuthLayout from "@/components/auth/AuthLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Crear cuenta | D2JPS",
  description:
    "Crea una cuenta para comprar y vender objetos digitales en D2JPS.",
};

export default function RegisterPage() {
  return (
    <AuthLayout type="register">
      <RegisterForm />
    </AuthLayout>
  );
}