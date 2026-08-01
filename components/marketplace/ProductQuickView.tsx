"use client";

import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  Monitor,
  ShieldCheck,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";

import Button from "@/components/ui/Button";
import type { MarketplaceProduct } from "@/data/mockData";

type ProductQuickViewProps = {
  product: MarketplaceProduct;
  onClose: () => void;
  onBuy: () => void;
};

export default function ProductQuickView({
  product,
  onClose,
  onBuy,
}: ProductQuickViewProps) {
  const router = useRouter();

  function openFullProductPage() {
    onClose();
    router.push(`/producto/${product.id}`);
  }

  return (
    <div
      className="product-modal-backdrop"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          className="product-modal-close"
          type="button"
          aria-label="Cerrar detalle"
          onClick={onClose}
        >
          <X size={20} />
        </button>

        <div className={`product-modal-art ${product.theme}`}>
          <div className="product-modal-symbol">
            {product.icon === "sword" && "⚔"}
            {product.icon === "shield" && "⬡"}
            {product.icon === "gem" && "◇"}
            {product.icon === "crown" && "♛"}
          </div>

          <span>{product.rarity}</span>
        </div>

        <div className="product-modal-content">
          <span className="product-modal-game">
            {product.game}
          </span>

          <h2 id="product-modal-title">
            {product.name}
          </h2>

          <p className="product-modal-description">
            {product.description}
          </p>

          <div className="product-modal-details">
            <article>
              <UserRound size={17} />

              <div>
                <span>Vendedor</span>
                <strong>{product.seller}</strong>
              </div>
            </article>

            <article>
              <Clock3 size={17} />

              <div>
                <span>Entrega</span>
                <strong>{product.delivery}</strong>
              </div>
            </article>

            <article>
              <Monitor size={17} />

              <div>
                <span>Plataforma</span>
                <strong>{product.platform}</strong>
              </div>
            </article>

            <article>
              <CheckCircle2 size={17} />

              <div>
                <span>Disponibilidad</span>
                <strong>{product.stock}</strong>
              </div>
            </article>
          </div>

          <div className="product-security-box">
            <ShieldCheck size={22} />

            <div>
              <strong>Compra protegida</strong>

              <span>
                El pago se mantendrá protegido hasta confirmar
                correctamente la entrega.
              </span>
            </div>
          </div>

          <div className="product-modal-footer">
            <div>
              <span>Precio total</span>
              <strong>{product.price}</strong>
            </div>

            <div className="product-modal-actions">
              <button
                className="product-full-page-link"
                type="button"
                onClick={openFullProductPage}
              >
                Ver página completa
              </button>

              <Button onClick={onBuy}>
                <ShoppingCart size={17} />
                Comprar ahora
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}