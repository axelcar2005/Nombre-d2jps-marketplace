"use client";

import Link from "next/link";
import {
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  Clock3,
  Gamepad2,
  Heart,
  PackageOpen,
  Search,
  ShieldCheck,
  Store,
  Trash2,
  X,
} from "lucide-react";

import PlatformHeader from "@/components/layout/PlatformHeader";

import {
  offers,
  type MarketplaceProduct,
} from "@/data/mockData";

import { useFavorites } from "@/hooks/useFavorites";

const safeOffers: MarketplaceProduct[] =
  Array.isArray(offers)
    ? offers
    : [];

function formatProductPrice(
  value: unknown,
) {
  if (
    typeof value === "string" &&
    value.startsWith("$")
  ) {
    return value;
  }

  const numericValue = Number(value);

  if (Number.isFinite(numericValue)) {
    return new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: "USD",
      },
    ).format(numericValue);
  }

  return String(value ?? "$0.00");
}

export default function FavoritesPageClient() {
  const {
    favoriteIds,
    isReady,
    removeFavorite,
    clearFavorites,
  } = useFavorites();

  const [query, setQuery] =
    useState("");

  const [selectedGame, setSelectedGame] =
    useState("Todos");

  const favoriteProducts = useMemo(() => {
    return safeOffers.filter((product) =>
      favoriteIds.includes(
        String(product.id),
      ),
    );
  }, [favoriteIds]);

  const availableGames = useMemo(() => {
    return [
      "Todos",
      ...Array.from(
        new Set(
          favoriteProducts.map(
            (product) => product.game,
          ),
        ),
      ),
    ];
  }, [favoriteProducts]);

  const filteredFavorites =
    useMemo(() => {
      const normalizedQuery = query
        .trim()
        .toLowerCase();

      return favoriteProducts.filter(
        (product) => {
          const matchesGame =
            selectedGame === "Todos" ||
            product.game ===
              selectedGame;

          const searchableText = [
            product.name,
            product.game,
            product.seller,
            product.rarity,
          ]
            .join(" ")
            .toLowerCase();

          const matchesQuery =
            normalizedQuery.length === 0 ||
            searchableText.includes(
              normalizedQuery,
            );

          return (
            matchesGame &&
            matchesQuery
          );
        },
      );
    }, [
      favoriteProducts,
      query,
      selectedGame,
    ]);

  function resetFilters() {
    setQuery("");
    setSelectedGame("Todos");
  }

  return (
    <main className="favorites-page">
      <PlatformHeader active="favoritos" />

      <div className="favorites-container">
        <section className="favorites-hero">
          <div className="favorites-hero-grid" />
          <div className="favorites-hero-glow" />

          <div>
            <span className="favorites-eyebrow">
              <Heart size={15} />
              Colección personal
            </span>

            <h1>
              Guarda los objetos que no quieres perder.
            </h1>

            <p>
              Revisa tus productos favoritos,
              compáralos y entra directamente a
              la publicación antes de comprar.
            </p>
          </div>

          <div className="favorites-hero-card">
            <Heart size={27} />

            <div>
              <strong>
                {favoriteProducts.length}
              </strong>

              <span>
                {favoriteProducts.length === 1
                  ? "Producto guardado"
                  : "Productos guardados"}
              </span>
            </div>
          </div>
        </section>

        <section className="favorites-toolbar">
          <div className="favorites-search">
            <Search size={17} />

            <input
              aria-label="Buscar favoritos"
              placeholder="Buscar producto, juego o vendedor..."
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

          <select
            aria-label="Filtrar por juego"
            value={selectedGame}
            onChange={(event) =>
              setSelectedGame(
                event.target.value,
              )
            }
          >
            {availableGames.map(
              (game) => (
                <option
                  key={game}
                  value={game}
                >
                  {game === "Todos"
                    ? "Todos los juegos"
                    : game}
                </option>
              ),
            )}
          </select>

          <button
            className="favorites-reset"
            type="button"
            onClick={resetFilters}
          >
            Restablecer
          </button>

          {favoriteProducts.length > 0 && (
            <button
              className="favorites-clear"
              type="button"
              onClick={clearFavorites}
            >
              <Trash2 size={15} />
              Vaciar favoritos
            </button>
          )}
        </section>

        {!isReady ? (
          <section className="favorites-loading">
            <Heart size={35} />
            <span>
              Cargando tus favoritos...
            </span>
          </section>
        ) : favoriteProducts.length === 0 ? (
          <section className="favorites-empty">
            <span>
              <Heart size={46} />
            </span>

            <h2>
              Todavía no guardaste productos
            </h2>

            <p>
              Pulsa el corazón de cualquier
              publicación para añadirla aquí.
            </p>

            <Link href="/mercado">
              Explorar mercado
              <ArrowRight size={16} />
            </Link>
          </section>
        ) : filteredFavorites.length === 0 ? (
          <section className="favorites-empty">
            <span>
              <Search size={42} />
            </span>

            <h2>
              No encontramos coincidencias
            </h2>

            <p>
              Cambia la búsqueda o restablece
              los filtros.
            </p>

            <button
              type="button"
              onClick={resetFilters}
            >
              Mostrar todos
            </button>
          </section>
        ) : (
          <>
            <div className="favorites-heading">
              <div>
                <span>Tu colección</span>

                <h2>
                  {filteredFavorites.length}{" "}
                  {filteredFavorites.length === 1
                    ? "producto"
                    : "productos"}
                </h2>
              </div>

              <span>
                Guardados en este navegador
              </span>
            </div>

            <section className="favorites-grid">
              {filteredFavorites.map(
                (product) => (
                  <article
                    className="favorite-product-card"
                    key={product.id}
                  >
                    <Link
                      className="favorite-product-link"
                      href={`/producto/${product.id}`}
                    >
                      <div
                        className={`favorite-product-art ${product.theme}`}
                      >
                        <span className="favorite-rarity">
                          {product.rarity}
                        </span>

                        <PackageOpen
                          size={76}
                          strokeWidth={1.15}
                        />

                        <div className="favorite-art-glow" />
                      </div>

                      <div className="favorite-product-content">
                        <span className="favorite-game">
                          <Gamepad2 size={13} />
                          {product.game}
                        </span>

                        <h3>
                          {product.name}
                        </h3>

                        <div className="favorite-product-meta">
                          <span>
                            <Store size={13} />
                            {product.seller}
                          </span>

                          <span>
                            <Clock3 size={13} />
                            {product.delivery}
                          </span>
                        </div>

                        <div className="favorite-product-bottom">
                          <strong>
                            {formatProductPrice(
                              product.price,
                            )}
                          </strong>

                          <span>
                            Ver publicación
                            <ArrowRight
                              size={14}
                            />
                          </span>
                        </div>
                      </div>
                    </Link>

                    <button
                      className="favorite-remove-button"
                      type="button"
                      onClick={() =>
                        removeFavorite(
                          product.id,
                        )
                      }
                    >
                      <Trash2 size={15} />
                      Eliminar
                    </button>
                  </article>
                ),
              )}
            </section>
          </>
        )}

        <section className="favorites-protection">
          <ShieldCheck size={23} />

          <div>
            <strong>
              Tus favoritos se guardan localmente
            </strong>

            <span>
              Cuando conectemos usuarios y
              Supabase, la colección se
              sincronizará entre dispositivos.
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}