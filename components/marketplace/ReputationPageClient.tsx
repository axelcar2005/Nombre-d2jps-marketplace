"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Crown,
  Gamepad2,
  MessageCircle,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  UserRound,
  X,
} from "lucide-react";

import PlatformHeader from "@/components/layout/PlatformHeader";

type ReviewType =
  | "positive"
  | "neutral"
  | "negative";

type ReviewRole =
  | "buyer"
  | "seller";

type Review = {
  id: number;
  author: string;
  initials: string;
  avatarClass: string;
  verified: boolean;
  type: ReviewType;
  role: ReviewRole;
  rating: number;
  title: string;
  comment: string;
  product: string;
  game: string;
  date: string;
  transactionId: string;
  helpful: number;
};

type ReviewFilter =
  | "all"
  | ReviewType;

type RoleFilter =
  | "all"
  | ReviewRole;

const reviews: Review[] = [
  {
    id: 1,
    author: "LadderGod",
    initials: "LA",
    avatarClass: "purple",
    verified: true,
    type: "positive",
    role: "seller",
    rating: 5,
    title: "Operación rápida y segura",
    comment:
      "El comprador respondió rápido y confirmó la entrega inmediatamente. Todo salió perfecto.",
    product: "Grief Phase Blade",
    game: "Diablo II: Resurrected",
    date: "Hoy, 10:48",
    transactionId: "D2J-1048",
    helpful: 24,
  },
  {
    id: 2,
    author: "D2Trader",
    initials: "D2",
    avatarClass: "blue",
    verified: true,
    type: "positive",
    role: "seller",
    rating: 5,
    title: "Excelente comunicación",
    comment:
      "Coordinamos la partida y el horario sin problemas. Usuario serio y recomendado.",
    product: "Enigma Mage Plate",
    game: "Diablo II: Resurrected",
    date: "Ayer, 18:20",
    transactionId: "D2J-1047",
    helpful: 18,
  },
  {
    id: 3,
    author: "ExileVault",
    initials: "EX",
    avatarClass: "cyan",
    verified: true,
    type: "positive",
    role: "buyer",
    rating: 5,
    title: "Entrega confirmada",
    comment:
      "La operación se completó correctamente y el pago se liberó sin retrasos.",
    product: "Mirror of Kalandra",
    game: "Path of Exile 2",
    date: "30 jul, 19:04",
    transactionId: "D2J-1042",
    helpful: 12,
  },
  {
    id: 4,
    author: "AzerothMarket",
    initials: "AZ",
    avatarClass: "green",
    verified: true,
    type: "neutral",
    role: "seller",
    rating: 3,
    title: "Hubo una pequeña demora",
    comment:
      "La comunicación fue buena, pero tuvimos que cambiar dos veces el horario de entrega.",
    product: "Spectral Tiger",
    game: "World of Warcraft",
    date: "29 jul, 14:32",
    transactionId: "D2J-1039",
    helpful: 7,
  },
  {
    id: 5,
    author: "RuneHunter",
    initials: "RH",
    avatarClass: "orange",
    verified: false,
    type: "positive",
    role: "buyer",
    rating: 4,
    title: "Todo correcto",
    comment:
      "La operación fue clara y se confirmó el objeto antes de liberar el pago.",
    product: "OSRS Gold Pack",
    game: "Old School RuneScape",
    date: "27 jul, 11:20",
    transactionId: "D2J-1028",
    helpful: 9,
  },
  {
    id: 6,
    author: "ChaosDealer",
    initials: "CH",
    avatarClass: "red",
    verified: true,
    type: "negative",
    role: "seller",
    rating: 2,
    title: "Operación cancelada",
    comment:
      "El usuario no pudo conectarse a la hora acordada y finalmente cancelamos la operación.",
    product: "Divine Orb Pack",
    game: "Path of Exile 2",
    date: "24 jul, 17:45",
    transactionId: "D2J-1019",
    helpful: 4,
  },
];

const reviewTypeLabels: Record<
  ReviewType,
  string
> = {
  positive: "Positiva",
  neutral: "Neutral",
  negative: "Negativa",
};

const roleLabels: Record<
  ReviewRole,
  string
> = {
  buyer: "Como comprador",
  seller: "Como vendedor",
};

export default function ReputationPageClient() {
  const [query, setQuery] = useState("");

  const [reviewFilter, setReviewFilter] =
    useState<ReviewFilter>("all");

  const [roleFilter, setRoleFilter] =
    useState<RoleFilter>("all");

  const [selectedReview, setSelectedReview] =
    useState<Review | null>(null);

  const [helpfulReviews, setHelpfulReviews] =
    useState<number[]>([]);

  const [toast, setToast] = useState("");

  const positiveReviews = reviews.filter(
    (review) =>
      review.type === "positive",
  ).length;

  const neutralReviews = reviews.filter(
    (review) =>
      review.type === "neutral",
  ).length;

  const negativeReviews = reviews.filter(
    (review) =>
      review.type === "negative",
  ).length;

  const averageRating =
    reviews.reduce(
      (total, review) =>
        total + review.rating,
      0,
    ) / reviews.length;

  const positivePercentage = Math.round(
    (positiveReviews / reviews.length) *
      100,
  );

  const filteredReviews = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    return reviews.filter((review) => {
      const searchableText = [
        review.author,
        review.title,
        review.comment,
        review.product,
        review.game,
        review.transactionId,
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery =
        normalizedQuery.length === 0 ||
        searchableText.includes(
          normalizedQuery,
        );

      const matchesReviewType =
        reviewFilter === "all" ||
        review.type === reviewFilter;

      const matchesRole =
        roleFilter === "all" ||
        review.role === roleFilter;

      return (
        matchesQuery &&
        matchesReviewType &&
        matchesRole
      );
    });
  }, [
    query,
    reviewFilter,
    roleFilter,
  ]);

  function showMessage(message: string) {
    setToast(message);

    window.setTimeout(() => {
      setToast("");
    }, 2600);
  }

  function resetFilters() {
    setQuery("");
    setReviewFilter("all");
    setRoleFilter("all");
  }

  function toggleHelpful(reviewId: number) {
    setHelpfulReviews(
      (currentReviews) => {
        const alreadyMarked =
          currentReviews.includes(
            reviewId,
          );

        if (alreadyMarked) {
          return currentReviews.filter(
            (id) => id !== reviewId,
          );
        }

        return [
          ...currentReviews,
          reviewId,
        ];
      },
    );
  }

  function renderStars(
    rating: number,
    size = 14,
  ) {
    return Array.from(
      { length: 5 },
      (_, index) => (
        <Star
          key={index}
          size={size}
          fill={
            index < rating
              ? "currentColor"
              : "none"
          }
        />
      ),
    );
  }

  return (
    <main className="reputation-page">
      <PlatformHeader
        active="reputacion"
        onSupport={() =>
          showMessage(
            "La sección de Soporte será creada próximamente.",
          )
        }
        onProfile={() =>
          showMessage(
            "El perfil completo será creado próximamente.",
          )
        }
      />

      <div className="reputation-container">
        <section className="reputation-hero">
          <div className="reputation-hero-grid" />
          <div className="reputation-hero-glow" />

          <div className="reputation-user">
            <div className="reputation-avatar">
              AC

              <span>
                <BadgeCheck size={18} />
              </span>
            </div>

            <div className="reputation-user-content">
              <span className="reputation-eyebrow">
                <ShieldCheck size={15} />
                Perfil de confianza
              </span>

              <div className="reputation-name">
                <h1>AxelCar</h1>

                <span>
                  Usuario verificado
                </span>
              </div>

              <p>
                Miembro activo del marketplace
                especializado en objetos,
                monedas y servicios digitales.
              </p>

              <div className="reputation-user-meta">
                <span>
                  <CalendarDays size={14} />
                  Miembro desde julio de 2026
                </span>

                <span>
                  <Gamepad2 size={14} />
                  4 mercados utilizados
                </span>

                <span>
                  <CheckCircle2 size={14} />
                  Identidad verificada
                </span>
              </div>
            </div>
          </div>

          <div className="reputation-rating-card">
            <div className="reputation-rating-top">
              <span>Reputación general</span>

              <Trophy size={22} />
            </div>

            <strong>
              {averageRating.toFixed(1)}
            </strong>

            <div className="reputation-stars">
              {renderStars(
                Math.round(averageRating),
                18,
              )}
            </div>

            <span>
              Basado en {reviews.length}{" "}
              valoraciones de demostración
            </span>

            <div className="reputation-positive-bar">
              <div>
                <span>
                  Opiniones positivas
                </span>

                <strong>
                  {positivePercentage}%
                </strong>
              </div>

              <div className="reputation-bar">
                <span
                  style={{
                    width: `${positivePercentage}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="reputation-summary">
          <article>
            <span className="reputation-summary-icon operations">
              <PackageCheck size={21} />
            </span>

            <div>
              <span>
                Operaciones completadas
              </span>

              <strong>42</strong>

              <small>
                Compras y ventas exitosas
              </small>
            </div>
          </article>

          <article>
            <span className="reputation-summary-icon positive">
              <ThumbsUp size={21} />
            </span>

            <div>
              <span>
                Valoraciones positivas
              </span>

              <strong>
                {positiveReviews}
              </strong>

              <small>
                Experiencias recomendadas
              </small>
            </div>
          </article>

          <article>
            <span className="reputation-summary-icon response">
              <Clock3 size={21} />
            </span>

            <div>
              <span>
                Tiempo de respuesta
              </span>

              <strong>8 min</strong>

              <small>
                Promedio de respuesta
              </small>
            </div>
          </article>

          <article>
            <span className="reputation-summary-icon rank">
              <Crown size={21} />
            </span>

            <div>
              <span>Nivel de confianza</span>

              <strong>Oro</strong>

              <small>
                Perfil con buen historial
              </small>
            </div>
          </article>
        </section>

        <section className="reputation-layout">
          <section className="reputation-reviews-panel">
            <div className="reputation-panel-heading">
              <div>
                <span>
                  Historial público
                </span>

                <h2>
                  Valoraciones recibidas
                </h2>
              </div>

              <span>
                Datos de demostración
              </span>
            </div>

            <div className="reputation-toolbar">
              <div className="reputation-search">
                <Search size={17} />

                <input
                  aria-label="Buscar valoraciones"
                  placeholder="Buscar usuario, producto, juego o comentario..."
                  value={query}
                  onChange={(event) =>
                    setQuery(
                      event.target.value,
                    )
                  }
                />

                {query.length > 0 && (
                  <button
                    type="button"
                    aria-label="Limpiar búsqueda"
                    onClick={() =>
                      setQuery("")
                    }
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="reputation-select">
                <ThumbsUp size={15} />

                <select
                  aria-label="Filtrar por valoración"
                  value={reviewFilter}
                  onChange={(event) =>
                    setReviewFilter(
                      event.target
                        .value as ReviewFilter,
                    )
                  }
                >
                  <option value="all">
                    Todas las opiniones
                  </option>

                  <option value="positive">
                    Positivas
                  </option>

                  <option value="neutral">
                    Neutrales
                  </option>

                  <option value="negative">
                    Negativas
                  </option>
                </select>

                <ChevronDown size={14} />
              </div>

              <div className="reputation-select">
                <ShoppingBag size={15} />

                <select
                  aria-label="Filtrar por función"
                  value={roleFilter}
                  onChange={(event) =>
                    setRoleFilter(
                      event.target
                        .value as RoleFilter,
                    )
                  }
                >
                  <option value="all">
                    Compras y ventas
                  </option>

                  <option value="buyer">
                    Como comprador
                  </option>

                  <option value="seller">
                    Como vendedor
                  </option>
                </select>

                <ChevronDown size={14} />
              </div>

              <button
                className="reputation-reset"
                type="button"
                onClick={resetFilters}
              >
                Restablecer
              </button>
            </div>

            <div className="reputation-results">
              <span>
                {filteredReviews.length}{" "}
                {filteredReviews.length === 1
                  ? "valoración"
                  : "valoraciones"}
              </span>
            </div>

            {filteredReviews.length > 0 ? (
              <div className="reputation-review-list">
                {filteredReviews.map(
                  (review) => {
                    const markedHelpful =
                      helpfulReviews.includes(
                        review.id,
                      );

                    return (
                      <article
                        className="reputation-review-card"
                        key={review.id}
                      >
                        <div
                          className={`reputation-review-avatar ${review.avatarClass}`}
                        >
                          {review.initials}

                          {review.verified && (
                            <span>
                              <BadgeCheck
                                size={13}
                              />
                            </span>
                          )}
                        </div>

                        <div className="reputation-review-content">
                          <div className="reputation-review-top">
                            <div>
                              <strong>
                                {review.author}
                              </strong>

                              <span>
                                {
                                  roleLabels[
                                    review.role
                                  ]
                                }
                              </span>
                            </div>

                            <span>
                              {review.date}
                            </span>
                          </div>

                          <div className="reputation-review-rating">
                            <div>
                              {renderStars(
                                review.rating,
                              )}
                            </div>

                            <span
                              className={
                                review.type
                              }
                            >
                              {
                                reviewTypeLabels[
                                  review.type
                                ]
                              }
                            </span>
                          </div>

                          <h3>{review.title}</h3>

                          <p>{review.comment}</p>

                          <div className="reputation-review-product">
                            <Gamepad2 size={14} />

                            <div>
                              <span>
                                {review.game}
                              </span>

                              <strong>
                                {review.product}
                              </strong>
                            </div>

                            <span>
                              {
                                review.transactionId
                              }
                            </span>
                          </div>

                          <div className="reputation-review-actions">
                            <button
                              className={
                                markedHelpful
                                  ? "active"
                                  : ""
                              }
                              type="button"
                              onClick={() =>
                                toggleHelpful(
                                  review.id,
                                )
                              }
                            >
                              <ThumbsUp
                                size={14}
                              />

                              Útil ·{" "}
                              {review.helpful +
                                (markedHelpful
                                  ? 1
                                  : 0)}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setSelectedReview(
                                  review,
                                )
                              }
                            >
                              Ver detalle
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  },
                )}
              </div>
            ) : (
              <div className="reputation-empty">
                <Search size={37} />

                <h3>
                  No encontramos valoraciones
                </h3>

                <p>
                  Cambia los filtros o realiza
                  otra búsqueda.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                >
                  Mostrar todo el historial
                </button>
              </div>
            )}
          </section>

          <aside className="reputation-side-column">
            <section className="reputation-breakdown">
              <div className="reputation-side-heading">
                <Star size={19} />

                <div>
                  <h2>
                    Distribución de opiniones
                  </h2>

                  <span>
                    Historial de valoraciones
                  </span>
                </div>
              </div>

              <article>
                <span>
                  <ThumbsUp size={14} />
                  Positivas
                </span>

                <div>
                  <span
                    style={{
                      width: `${positivePercentage}%`,
                    }}
                  />
                </div>

                <strong>
                  {positiveReviews}
                </strong>
              </article>

              <article>
                <span>
                  <MessageCircle size={14} />
                  Neutrales
                </span>

                <div>
                  <span
                    style={{
                      width: `${
                        (neutralReviews /
                          reviews.length) *
                        100
                      }%`,
                    }}
                  />
                </div>

                <strong>
                  {neutralReviews}
                </strong>
              </article>

              <article>
                <span>
                  <ThumbsDown size={14} />
                  Negativas
                </span>

                <div>
                  <span
                    style={{
                      width: `${
                        (negativeReviews /
                          reviews.length) *
                        100
                      }%`,
                    }}
                  />
                </div>

                <strong>
                  {negativeReviews}
                </strong>
              </article>
            </section>

            <section className="reputation-badges">
              <div className="reputation-side-heading">
                <Trophy size={19} />

                <div>
                  <h2>
                    Distintivos obtenidos
                  </h2>

                  <span>
                    Logros del marketplace
                  </span>
                </div>
              </div>

              <article>
                <span className="gold">
                  <Crown size={20} />
                </span>

                <div>
                  <strong>
                    Comerciante de oro
                  </strong>

                  <small>
                    Más de 25 operaciones
                  </small>
                </div>
              </article>

              <article>
                <span className="green">
                  <ShieldCheck size={20} />
                </span>

                <div>
                  <strong>
                    Usuario verificado
                  </strong>

                  <small>
                    Identidad confirmada
                  </small>
                </div>
              </article>

              <article>
                <span className="purple">
                  <Clock3 size={20} />
                </span>

                <div>
                  <strong>
                    Respuesta rápida
                  </strong>

                  <small>
                    Promedio menor a 10 min
                  </small>
                </div>
              </article>
            </section>

            <section className="reputation-safety">
              <ShieldCheck size={25} />

              <div>
                <strong>
                  Reputación transparente
                </strong>

                <p>
                  Las valoraciones reales solo
                  podrán publicarse después de una
                  operación completada.
                </p>
              </div>
            </section>
          </aside>
        </section>
      </div>

      {selectedReview && (
        <div
          className="reputation-modal-backdrop"
          role="presentation"
          onMouseDown={() =>
            setSelectedReview(null)
          }
        >
          <section
            className="reputation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reputation-modal-title"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <button
              className="reputation-modal-close"
              type="button"
              aria-label="Cerrar"
              onClick={() =>
                setSelectedReview(null)
              }
            >
              <X size={19} />
            </button>

            <div className="reputation-modal-author">
              <div
                className={`reputation-review-avatar ${selectedReview.avatarClass}`}
              >
                {selectedReview.initials}
              </div>

              <div>
                <span>
                  Valoración de
                </span>

                <h2 id="reputation-modal-title">
                  {selectedReview.author}
                </h2>
              </div>
            </div>

            <div className="reputation-modal-rating">
              <div>
                {renderStars(
                  selectedReview.rating,
                  18,
                )}
              </div>

              <span
                className={
                  selectedReview.type
                }
              >
                {
                  reviewTypeLabels[
                    selectedReview.type
                  ]
                }
              </span>
            </div>

            <h3>
              {selectedReview.title}
            </h3>

            <p>
              {selectedReview.comment}
            </p>

            <div className="reputation-modal-grid">
              <article>
                <Gamepad2 size={17} />

                <div>
                  <span>Juego</span>

                  <strong>
                    {selectedReview.game}
                  </strong>
                </div>
              </article>

              <article>
                <ShoppingBag size={17} />

                <div>
                  <span>Producto</span>

                  <strong>
                    {selectedReview.product}
                  </strong>
                </div>
              </article>

              <article>
                <UserRound size={17} />

                <div>
                  <span>Tipo</span>

                  <strong>
                    {
                      roleLabels[
                        selectedReview.role
                      ]
                    }
                  </strong>
                </div>
              </article>

              <article>
                <CalendarDays size={17} />

                <div>
                  <span>Fecha</span>

                  <strong>
                    {selectedReview.date}
                  </strong>
                </div>
              </article>
            </div>

            <div className="reputation-modal-transaction">
              <ShieldCheck size={20} />

              <div>
                <span>
                  Operación verificada
                </span>

                <strong>
                  {
                    selectedReview.transactionId
                  }
                </strong>
              </div>
            </div>
          </section>
        </div>
      )}

      {toast && (
        <div className="marketplace-toast">
          <span>✓</span>
          <p>{toast}</p>
        </div>
      )}
    </main>
  );
}