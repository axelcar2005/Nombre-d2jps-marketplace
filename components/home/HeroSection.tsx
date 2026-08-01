import {
  ArrowRight,
  BadgeCheck,
  Gem,
  Shield,
  Sparkles,
  Sword,
  UsersRound,
} from "lucide-react";

import Button from "@/components/ui/Button";

type HeroSectionProps = {
  onExplore: () => void;
  onSell: () => void;
};

export default function HeroSection({
  onExplore,
  onSell,
}: HeroSectionProps) {
  return (
    <section className="hero premium-hero" id="inicio">
      <div className="hero-grid-background" />
      <div className="hero-light hero-light-purple" />
      <div className="hero-light hero-light-orange" />

      <div className="hero-content">
        <span className="eyebrow">
          <Shield size={16} />
          Comercio gamer protegido
        </span>

        <h1>
          Tu inventario tiene valor.
          <span> Conviértelo en oportunidades.</span>
        </h1>

        <p>
          Compra y vende objetos, monedas y servicios entre
          jugadores. Operaciones protegidas, vendedores
          verificados y reputación transparente.
        </p>

        <div className="hero-buttons">
          <Button onClick={onExplore}>
            Explorar mercado
            <ArrowRight size={16} />
          </Button>

          <Button variant="secondary" onClick={onSell}>
            Publicar un objeto
          </Button>
        </div>

        <div className="hero-proof">
          <span>
            <BadgeCheck size={16} />
            Vendedores verificados
          </span>

          <span>
            <UsersRound size={16} />
            Comunidad activa
          </span>

          <span>
            <Shield size={16} />
            Protección comercial
          </span>
        </div>
      </div>

      <div className="hero-art" aria-hidden="true">
        <div className="hero-orbit hero-orbit-large" />
        <div className="hero-orbit hero-orbit-small" />

        <Sparkles className="hero-spark hero-spark-one" />
        <Sparkles className="hero-spark hero-spark-two" />

        <div className="hero-emblem">
          <Sword className="hero-sword hero-sword-left" />
          <Sword className="hero-sword hero-sword-right" />

          <div className="hero-shield">
            <Shield strokeWidth={1.1} />
            <Gem className="hero-gem" />
          </div>
        </div>

        <div className="floating-card floating-card-one">
          <span className="floating-status" />

          <div>
            <small>Operación protegida</small>
            <strong>Pago en escrow</strong>
          </div>
        </div>

        <div className="floating-card floating-card-two">
          <BadgeCheck size={19} />

          <div>
            <small>Vendedor</small>
            <strong>100% verificado</strong>
          </div>
        </div>
      </div>
    </section>
  );
}