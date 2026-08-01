"use client";

import Link from "next/link";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  BadgeCheck,
  Check,
  ChevronLeft,
  Clock3,
  Crown,
  Gem,
  Heart,
  MessageCircle,
  Minus,
  Monitor,
  Plus,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Sword,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import PlatformHeader from "@/components/layout/PlatformHeader";
import Button from "@/components/ui/Button";

import type {
  ItemIconName,
  MarketplaceProduct,
} from "@/data/mockData";

type ProductDetailsPageProps = {
  product: MarketplaceProduct;
  relatedProducts?: MarketplaceProduct[];
};

type ProductWithDatabaseData =
  MarketplaceProduct & {
    userId?: string;
    imageUrl?: string;
    createdAt?: string;
    isDatabaseProduct?: boolean;
    sellerInitials?: string;
    rating?: number;
    reviews?: number;
    sellerRating?: number;
    sellerSales?: number;
    sellerSuccess?: number;
  };

const productIcons: Record<
  ItemIconName,
  LucideIcon
> = {
  sword: Sword,
  shield: Shield,
  gem: Gem,
  crown: Crown,
};

function getSellerInitials(
  sellerName: string,
) {
  const words = sellerName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`
      .toUpperCase();
  }

  return (
    sellerName
      .trim()
      .slice(0, 2)
      .toUpperCase() || "US"
  );
}

function getSafeStock(
  stock: unknown,
) {
  const numericStock =
    Number(stock);

  if (
    !Number.isInteger(
      numericStock,
    ) ||
    numericStock < 1
  ) {
    return 1;
  }

  return numericStock;
}

function formatSellerSales(
  value: number,
) {
  if (value >= 1000) {
    return `${(
      value / 1000
    ).toFixed(1)}K`;
  }

  return String(value);
}

export default function ProductDetailsPage({
  product,
  relatedProducts = [],
}: ProductDetailsPageProps) {
  const detailedProduct =
    product as ProductWithDatabaseData;

  const safeRelatedProducts =
    Array.isArray(
      relatedProducts,
    )
      ? relatedProducts
      : [];

  const isDatabaseProduct =
    Boolean(
      detailedProduct.isDatabaseProduct,
    );

  const imageUrl =
    detailedProduct.imageUrl?.trim() ??
    "";

  const sellerInitials =
    detailedProduct.sellerInitials ||
    getSellerInitials(
      product.seller,
    );

  const availableStock =
    getSafeStock(product.stock);

  const maximumQuantity =
    Math.max(1, availableStock);

  const rating =
    detailedProduct.rating ??
    (isDatabaseProduct
      ? 0
      : 4.9);

  const reviewCount =
    detailedProduct.reviews ??
    (isDatabaseProduct
      ? 0
      : 128);

  const sellerRating =
    detailedProduct.sellerRating ??
    (isDatabaseProduct
      ? 0
      : 4.9);

  const sellerSales =
    detailedProduct.sellerSales ??
    (isDatabaseProduct
      ? 0
      : 2300);

  const sellerSuccess =
    detailedProduct.sellerSuccess ??
    (isDatabaseProduct
      ? 0
      : 98);

  const roundedRating =
    Math.round(rating);

  const ProductIcon =
    productIcons[product.icon] ??
    ShoppingCart;

  const [quantity, setQuantity] =
    useState(1);

  const [
    isFavorite,
    setIsFavorite,
  ] = useState(false);

  const [toast, setToast] =
    useState("");

  useEffect(() => {
    setQuantity(1);
    setIsFavorite(false);
  }, [product.id]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer =
      window.setTimeout(() => {
        setToast("");
      }, 2800);

    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  const visualStyle =
    useMemo(() => {
      if (!imageUrl) {
        return undefined;
      }

      return {
        backgroundImage: `
          linear-gradient(
            180deg,
            rgba(5, 7, 12, 0.12),
            rgba(5, 7, 12, 0.82)
          ),
          url("${imageUrl}")
        `,
        backgroundPosition:
          "center",
        backgroundSize: "cover",
      };
    }, [imageUrl]);

  function decreaseQuantity() {
    setQuantity((current) =>
      Math.max(
        1,
        current - 1,
      ),
    );
  }

  function increaseQuantity() {
    setQuantity((current) =>
      Math.min(
        maximumQuantity,
        current + 1,
      ),
    );
  }

  function simulatePurchase() {
    setToast(
      `Compra simulada de ${quantity} ${
        quantity === 1
          ? "unidad"
          : "unidades"
      } de ${product.name}.`,
    );
  }

  function toggleFavorite() {
    const nextValue =
      !isFavorite;

    setIsFavorite(nextValue);

    setToast(
      nextValue
        ? "Producto añadido a favoritos."
        : "Producto eliminado de favoritos.",
    );
  }

  function openSellerChat() {
    setToast(
      isDatabaseProduct
        ? "El chat real con este vendedor se conectará en la siguiente etapa."
        : "El chat con el vendedor se añadirá en una etapa posterior.",
    );
  }

  function openSellerProfile() {
    setToast(
      isDatabaseProduct
        ? "El perfil público de este vendedor se conectará próximamente."
        : "Este vendedor forma parte de los datos de demostración.",
    );
  }

  return (
    <main className="product-page">
      <PlatformHeader active="mercado" />

      <div className="product-page-container">
        <div className="product-breadcrumbs">
          <Link href="/mercado">
            <ChevronLeft size={16} />
            Volver al mercado
          </Link>

          <span>/</span>

          <span>
            {product.game}
          </span>

          <span>/</span>

          <strong>
            {product.name}
          </strong>
        </div>

        <section className="product-detail-layout">
          <div className="product-detail-visual">
            <div
              className={`product-detail-art ${product.theme}`}
              style={visualStyle}
            >
              <div className="product-detail-grid" />

              {!imageUrl && (
                <div className="product-detail-glow" />
              )}

              <Sparkles
                className="product-detail-spark product-detail-spark-one"
                size={26}
              />

              <Sparkles
                className="product-detail-spark product-detail-spark-two"
                size={17}
              />

              {!imageUrl && (
                <ProductIcon
                  className="product-detail-main-icon"
                  strokeWidth={1.15}
                />
              )}

              <span className="product-detail-rarity">
                {product.rarity}
              </span>

              <span className="product-detail-demo-badge">
                {isDatabaseProduct
                  ? "Publicación real"
                  : "Vista de demostración"}
              </span>
            </div>

            <div className="product-visual-features">
              <article>
                <ShieldCheck size={18} />

                <div>
                  <strong>
                    Compra protegida
                  </strong>

                  <span>
                    Escrow planificado
                  </span>
                </div>
              </article>

              <article>
                <Clock3 size={18} />

                <div>
                  <strong>
                    Entrega estimada
                  </strong>

                  <span>
                    {product.delivery}
                  </span>
                </div>
              </article>

              <article>
                <Monitor size={18} />

                <div>
                  <strong>
                    Plataforma
                  </strong>

                  <span>
                    {product.platform}
                  </span>
                </div>
              </article>
            </div>
          </div>

          <div className="product-detail-info">
            <span className="product-detail-game">
              {product.game}
            </span>

            <h1>
              {product.name}
            </h1>

            <div className="product-rating-row">
              <div className="product-stars">
                {[1, 2, 3, 4, 5].map(
                  (star) => (
                    <Star
                      key={star}
                      size={15}
                      fill={
                        star <=
                        roundedRating
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ),
                )}
              </div>

              {reviewCount > 0 ? (
                <>
                  <strong>
                    {rating.toFixed(1)}
                  </strong>

                  <span>
                    {reviewCount}{" "}
                    valoraciones
                    {!isDatabaseProduct &&
                      " demo"}
                  </span>
                </>
              ) : (
                <span>
                  Publicación nueva · Sin
                  valoraciones
                </span>
              )}
            </div>

            <p className="product-detail-description">
              {product.description}
            </p>

            <div className="product-price-section">
              <div>
                <span>
                  Precio del producto
                </span>

                <strong>
                  {product.price}
                </strong>
              </div>

              {product.discount && (
                <span className="product-discount">
                  {product.discount}
                </span>
              )}
            </div>

            <div className="product-availability">
              <Check size={16} />

              <strong>
                {availableStock}{" "}
                {availableStock === 1
                  ? "disponible"
                  : "disponibles"}
              </strong>

              <span>
                Listo para coordinar
                entrega
              </span>
            </div>

            <section className="product-seller-card">
              <div className="product-seller-avatar">
                {sellerInitials}
              </div>

              <div className="product-seller-main">
                <span>
                  Vendido por
                </span>

                <div>
                  <strong>
                    {product.seller}
                  </strong>

                  {isDatabaseProduct ? (
                    <ShieldCheck
                      size={15}
                    />
                  ) : (
                    <BadgeCheck
                      size={15}
                    />
                  )}
                </div>

                <small>
                  {isDatabaseProduct
                    ? "Vendedor registrado · Publicación real"
                    : "Vendedor verificado · Perfil demo"}
                </small>
              </div>

              <div className="product-seller-score">
                <strong>
                  {sellerRating > 0
                    ? sellerRating.toFixed(
                        1,
                      )
                    : "Nuevo"}
                </strong>

                <span>
                  {sellerRating > 0
                    ? "Calificación"
                    : "Sin valoraciones"}
                </span>
              </div>

              <button
                type="button"
                aria-label="Enviar mensaje al vendedor"
                onClick={openSellerChat}
              >
                <MessageCircle
                  size={18}
                />
              </button>
            </section>

            <div className="product-purchase-controls">
              <div className="product-quantity">
                <span>
                  Cantidad
                </span>

                <div>
                  <button
                    type="button"
                    aria-label="Disminuir cantidad"
                    disabled={
                      quantity <= 1
                    }
                    onClick={
                      decreaseQuantity
                    }
                  >
                    <Minus size={15} />
                  </button>

                  <strong>
                    {quantity}
                  </strong>

                  <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    disabled={
                      quantity >=
                      maximumQuantity
                    }
                    onClick={
                      increaseQuantity
                    }
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              <Button
                className="product-buy-button"
                onClick={
                  simulatePurchase
                }
              >
                <ShoppingCart
                  size={17}
                />

                Comprar ahora
              </Button>

              <Button
                className={`product-favorite-action ${
                  isFavorite
                    ? "is-active"
                    : ""
                }`}
                variant="secondary"
                aria-pressed={
                  isFavorite
                }
                onClick={
                  toggleFavorite
                }
              >
                <Heart
                  size={17}
                  fill={
                    isFavorite
                      ? "currentColor"
                      : "none"
                  }
                />

                {isFavorite
                  ? "Guardado"
                  : "Favorito"}
              </Button>
            </div>

            <div className="product-protection-card">
              <Shield size={25} />

              <div>
                <strong>
                  Tu dinero permanecerá
                  protegido
                </strong>

                <p>
                  El pago no se liberará
                  al vendedor hasta
                  confirmar correctamente
                  la entrega.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="product-information-grid">
          <article className="product-information-card">
            <span className="product-section-label">
              Sobre el producto
            </span>

            <h2>
              Descripción de la
              publicación
            </h2>

            <p>
              {product.description}
            </p>

            <div className="product-feature-list">
              <span>
                <Check size={15} />
                Producto listo para
                entrega
              </span>

              <span>
                <Check size={15} />

                {isDatabaseProduct
                  ? "Vendedor registrado"
                  : "Vendedor con reputación"}
              </span>

              <span>
                <Check size={15} />
                Comunicación protegida
              </span>

              <span>
                <Check size={15} />
                Historial de la operación
              </span>
            </div>
          </article>

          <article className="product-information-card">
            <span className="product-section-label">
              Proceso
            </span>

            <h2>
              ¿Cómo funcionará la
              entrega?
            </h2>

            <div className="delivery-steps">
              <article>
                <span>1</span>

                <div>
                  <strong>
                    Realizas el pedido
                  </strong>

                  <p>
                    El pago queda protegido
                    al iniciar.
                  </p>
                </div>
              </article>

              <article>
                <span>2</span>

                <div>
                  <strong>
                    Coordinas con el
                    vendedor
                  </strong>

                  <p>
                    Acuerdan servidor,
                    horario y método.
                  </p>
                </div>
              </article>

              <article>
                <span>3</span>

                <div>
                  <strong>
                    Recibes el producto
                  </strong>

                  <p>
                    Compruebas el objeto
                    antes de confirmar.
                  </p>
                </div>
              </article>

              <article>
                <span>4</span>

                <div>
                  <strong>
                    Se libera el pago
                  </strong>

                  <p>
                    El vendedor recibe el
                    saldo.
                  </p>
                </div>
              </article>
            </div>
          </article>

          <aside className="product-seller-summary">
            <div className="product-seller-summary-header">
              <div className="product-seller-avatar large">
                {sellerInitials}
              </div>

              <div>
                <strong>
                  {product.seller}
                </strong>

                <span>
                  {isDatabaseProduct ? (
                    <ShieldCheck
                      size={14}
                    />
                  ) : (
                    <BadgeCheck
                      size={14}
                    />
                  )}

                  {isDatabaseProduct
                    ? "Vendedor registrado"
                    : "Perfil verificado"}
                </span>
              </div>
            </div>

            <div className="product-seller-statistics">
              <article>
                <strong>
                  {sellerRating > 0
                    ? `${sellerRating.toFixed(
                        1,
                      )}/5`
                    : "Nuevo"}
                </strong>

                <span>
                  Calificación
                </span>
              </article>

              <article>
                <strong>
                  {sellerSales > 0
                    ? formatSellerSales(
                        sellerSales,
                      )
                    : "0"}
                </strong>

                <span>
                  Operaciones
                  {!isDatabaseProduct &&
                    " demo"}
                </span>
              </article>

              <article>
                <strong>
                  {sellerSuccess > 0
                    ? `${sellerSuccess}%`
                    : "—"}
                </strong>

                <span>
                  Entregas exitosas
                </span>
              </article>
            </div>

            <button
              type="button"
              onClick={
                openSellerProfile
              }
            >
              <UserRound size={16} />
              Ver perfil del vendedor
            </button>
          </aside>
        </section>

        {safeRelatedProducts.length >
          0 && (
          <section className="related-products-section">
            <div className="related-products-heading">
              <div>
                <span>
                  También podría
                  interesarte
                </span>

                <h2>
                  Productos relacionados
                </h2>
              </div>

              <Link href="/mercado">
                Ver todo el mercado
              </Link>
            </div>

            <div className="related-products-grid">
              {safeRelatedProducts.map(
                (relatedProduct) => {
                  const RelatedIcon =
                    productIcons[
                      relatedProduct.icon
                    ] ?? ShoppingCart;

                  const relatedDetails =
                    relatedProduct as ProductWithDatabaseData;

                  const relatedImageUrl =
                    relatedDetails.imageUrl?.trim() ??
                    "";

                  const relatedStyle =
                    relatedImageUrl
                      ? {
                          backgroundImage: `
                            linear-gradient(
                              180deg,
                              rgba(5, 7, 12, 0.08),
                              rgba(5, 7, 12, 0.8)
                            ),
                            url("${relatedImageUrl}")
                          `,
                          backgroundPosition:
                            "center",
                          backgroundSize:
                            "cover",
                        }
                      : undefined;

                  return (
                    <Link
                      className="related-product-card"
                      href={`/producto/${relatedProduct.id}`}
                      key={String(
                        relatedProduct.id,
                      )}
                      prefetch={false}
                    >
                      <div
                        className={`related-product-art ${relatedProduct.theme}`}
                        style={
                          relatedStyle
                        }
                      >
                        {!relatedImageUrl && (
                          <>
                            <div className="related-product-glow" />

                            <RelatedIcon
                              className="related-product-icon"
                              strokeWidth={
                                1.2
                              }
                            />
                          </>
                        )}

                        <span>
                          {
                            relatedProduct.rarity
                          }
                        </span>
                      </div>

                      <div className="related-product-content">
                        <small>
                          {
                            relatedProduct.game
                          }
                        </small>

                        <h3>
                          {
                            relatedProduct.name
                          }
                        </h3>

                        <div>
                          <strong>
                            {
                              relatedProduct.price
                            }
                          </strong>

                          <span>
                            {
                              relatedProduct.delivery
                            }
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                },
              )}
            </div>
          </section>
        )}

        <footer className="product-page-footer">
          <div>
            <strong>D2JPS</strong>

            <span>
              Marketplace gamer en
              desarrollo.
            </span>
          </div>

          <p>
            {isDatabaseProduct
              ? "Esta publicación fue creada por un usuario registrado. Las compras todavía funcionan como demostración."
              : "Los datos y operaciones mostrados forman parte de una demostración visual."}
          </p>
        </footer>
      </div>

      {toast && (
        <div
          className="marketplace-toast"
          role="status"
          aria-live="polite"
        >
          <span>✓</span>

          <p>{toast}</p>
        </div>
      )}
    </main>
  );
}