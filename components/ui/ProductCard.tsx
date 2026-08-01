"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import {
  Crown,
  Gem,
  Heart,
  Shield,
  Sparkles,
  Sword,
  type LucideIcon,
} from "lucide-react";

import type {
  ItemIconName,
  MarketplaceProduct,
} from "@/data/mockData";

import { useFavorites } from "@/hooks/useFavorites";

type ProductCardProps = {
  product: MarketplaceProduct;
  onOpen: (
    product: MarketplaceProduct,
  ) => void;
};

const itemIcons: Record<
  ItemIconName,
  LucideIcon
> = {
  sword: Sword,
  shield: Shield,
  gem: Gem,
  crown: Crown,
};

export default function ProductCard({
  product,
  onOpen,
}: ProductCardProps) {
  const {
    isReady,
    isFavorite,
    toggleFavorite,
  } = useFavorites();

  const [favoriteFeedback, setFavoriteFeedback] =
    useState("");

  const feedbackTimer = useRef<number | null>(
    null,
  );

  const productIsFavorite =
    isReady && isFavorite(product.id);

  const ItemIcon = itemIcons[product.icon];

  useEffect(() => {
    return () => {
      if (feedbackTimer.current !== null) {
        window.clearTimeout(
          feedbackTimer.current,
        );
      }
    };
  }, []);

  function handleMouseMove(
    event: MouseEvent<HTMLElement>,
  ) {
    const card = event.currentTarget;
    const rect =
      card.getBoundingClientRect();

    card.style.setProperty(
      "--mouse-x",
      `${
        event.clientX - rect.left
      }px`,
    );

    card.style.setProperty(
      "--mouse-y",
      `${
        event.clientY - rect.top
      }px`,
    );
  }

  function showFavoriteFeedback(
    message: string,
  ) {
    setFavoriteFeedback(message);

    if (feedbackTimer.current !== null) {
      window.clearTimeout(
        feedbackTimer.current,
      );
    }

    feedbackTimer.current =
      window.setTimeout(() => {
        setFavoriteFeedback("");
        feedbackTimer.current = null;
      }, 1200);
  }

  function handleFavorite(
    event: MouseEvent<HTMLButtonElement>,
  ) {
    event.stopPropagation();

    const wasAdded = toggleFavorite(
      product.id,
    );

    showFavoriteFeedback(
      wasAdded
        ? "Guardado"
        : "Eliminado",
    );
  }

  function handleCardKeyDown(
    event: KeyboardEvent<HTMLElement>,
  ) {
    if (
      event.key !== "Enter" &&
      event.key !== " "
    ) {
      return;
    }

    const target =
      event.target as HTMLElement;

    if (target.closest("button")) {
      return;
    }

    event.preventDefault();
    onOpen(product);
  }

  return (
    <article
      className="offer-card premium-offer-card interactive-product-card"
      onMouseMove={handleMouseMove}
      onClick={() => onOpen(product)}
      tabIndex={0}
      role="button"
      aria-label={`Abrir producto ${product.name}`}
      onKeyDown={handleCardKeyDown}
    >
      <div className="cursor-card-glow" />

      <div
        className={`offer-image item-art ${product.theme}`}
      >
        <div className="item-art-grid" />
        <div className="item-glow" />

        <Sparkles
          className="item-sparkle item-sparkle-one"
          size={17}
        />

        <Sparkles
          className="item-sparkle item-sparkle-two"
          size={12}
        />

        <ItemIcon
          className="item-main-icon"
          strokeWidth={1.25}
        />

        <span className="rarity-badge">
          {product.rarity}
        </span>

        <button
          className={`favorite-button ${
            productIsFavorite
              ? "is-favorite"
              : ""
          }`}
          type="button"
          aria-label={
            productIsFavorite
              ? `Quitar ${product.name} de favoritos`
              : `Añadir ${product.name} a favoritos`
          }
          aria-pressed={productIsFavorite}
          disabled={!isReady}
          onClick={handleFavorite}
        >
          <Heart
            size={17}
            fill={
              productIsFavorite
                ? "currentColor"
                : "none"
            }
          />
        </button>

        <span
          className={`favorite-feedback ${
            favoriteFeedback
              ? "is-visible"
              : ""
          }`}
          aria-live="polite"
        >
          {favoriteFeedback}
        </span>
      </div>

      <div className="offer-info">
        <div className="product-game">
          {product.game}
        </div>

        <h3>{product.name}</h3>

        <p className="delivery-label">
          {product.delivery}
        </p>

        <div className="price-row">
          <strong>{product.price}</strong>
          <span>{product.discount}</span>
        </div>

        <div className="seller-row">
          <span>Vendido por</span>
          <strong>{product.seller}</strong>
          <i />
        </div>
      </div>
    </article>
  );
}