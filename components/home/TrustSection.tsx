import { ShieldCheck, Star, Zap } from "lucide-react";

export default function TrustSection() {
  return (
    <section className="trust-row">
      <article>
        <div className="trust-icon">
          <ShieldCheck size={23} />
        </div>

        <div>
          <h3>Seguridad ante todo</h3>
          <p>Sistema de protección y verificación para cada operación.</p>
        </div>
      </article>

      <article>
        <div className="trust-icon">
          <Zap size={23} />
        </div>

        <div>
          <h3>Operaciones rápidas</h3>
          <p>Compra y vende de forma sencilla desde una misma cuenta.</p>
        </div>
      </article>

      <article>
        <div className="trust-icon">
          <Star size={23} />
        </div>

        <div>
          <h3>Reputación real</h3>
          <p>Consulta valoraciones y operaciones anteriores.</p>
        </div>
      </article>
    </section>
  );
}