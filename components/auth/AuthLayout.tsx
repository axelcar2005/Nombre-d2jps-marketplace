import Link from "next/link";
import type { ReactNode } from "react";

import {
  BadgeCheck,
  Gamepad2,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Zap,
} from "lucide-react";

type AuthLayoutProps = {
  children: ReactNode;
  type: "login" | "register";
};

export default function AuthLayout({
  children,
  type,
}: AuthLayoutProps) {
  const isLogin = type === "login";

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <aside className="auth-visual-panel">
          <div className="auth-grid-background" />
          <div className="auth-purple-glow" />
          <div className="auth-green-glow" />

          <Link
            className="auth-brand"
            href="/"
            aria-label="Volver al inicio"
          >
            <span>
              <Gamepad2 size={24} />
            </span>

            <strong>D2JPS</strong>
          </Link>

          <div className="auth-visual-content">
            <span className="auth-eyebrow">
              <Sparkles size={15} />
              Marketplace gamer
            </span>

            <h1>
              {isLogin
                ? "Tu inventario sigue esperándote."
                : "Convierte tu inventario en oportunidades."}
            </h1>

            <p>
              {isLogin
                ? "Entra a tu cuenta para administrar compras, ventas, mensajes y operaciones protegidas."
                : "Crea tu cuenta y comienza a comprar y vender objetos digitales entre jugadores."}
            </p>

            <div className="auth-feature-list">
              <article>
                <span>
                  <ShieldCheck size={21} />
                </span>

                <div>
                  <strong>Operaciones protegidas</strong>
                  <small>
                    Sistema de protección y seguimiento para cada
                    transacción.
                  </small>
                </div>
              </article>

              <article>
                <span>
                  <BadgeCheck size={21} />
                </span>

                <div>
                  <strong>Reputación transparente</strong>
                  <small>
                    Consulta el historial de compradores y vendedores.
                  </small>
                </div>
              </article>

              <article>
                <span>
                  <Zap size={21} />
                </span>

                <div>
                  <strong>Entrega coordinada</strong>
                  <small>
                    Comunícate directamente desde el sistema de mensajes.
                  </small>
                </div>
              </article>
            </div>
          </div>

          <div className="auth-community-card">
            <div className="auth-community-avatars">
              <span>LA</span>
              <span>D2</span>
              <span>EX</span>
              <span>AZ</span>
            </div>

            <div>
              <strong>Comunidad gamer activa</strong>

              <span>
                <UsersRound size={13} />
                Compra y vende dentro de tus juegos favoritos
              </span>
            </div>
          </div>
        </aside>

        <section className="auth-form-panel">
          <div className="auth-mobile-header">
            <Link href="/">
              <span>
                <Gamepad2 size={21} />
              </span>

              <strong>D2JPS</strong>
            </Link>
          </div>

          {children}
        </section>
      </section>
    </main>
  );
}