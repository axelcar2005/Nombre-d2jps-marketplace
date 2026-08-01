"use client";

import PlatformHeader from "@/components/layout/PlatformHeader";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  Clock3,
  Gamepad2,
  Layers3,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Trophy,
  UsersRound,
  X,
} from "lucide-react";

import {
  games,
  type MarketplaceGame,
} from "@/data/mockData";

type GameCategory =
  | "Todos"
  | "ARPG"
  | "MMORPG"
  | "Economía";

type SortOption =
  | "popular"
  | "name-asc"
  | "name-desc";

type GameExtraData = {
  category: Exclude<GameCategory, "Todos">;
  description: string;
  markets: string[];
  badge: string;
  status: string;
  className: string;
};

type EnrichedGame = MarketplaceGame & {
  extra: GameExtraData;
};

const gameExtraData: Record<string, GameExtraData> = {
  "Diablo II: Resurrected": {
    category: "ARPG",
    description:
      "Compra y vende runas, armas, armaduras, charms y objetos únicos para tus personajes.",
    markets: [
      "Armas",
      "Runas",
      "Armaduras",
      "Objetos únicos",
    ],
    badge: "Mercado destacado",
    status: "Alta actividad",
    className: "diablo",
  },

  "Path of Exile 2": {
    category: "ARPG",
    description:
      "Explora monedas, equipamiento, recursos y objetos especiales del mercado de Wraeclast.",
    markets: [
      "Monedas",
      "Equipo",
      "Recursos",
      "Reliquias",
    ],
    badge: "Mercado activo",
    status: "Alta actividad",
    className: "poe",
  },

  "World of Warcraft": {
    category: "MMORPG",
    description:
      "Encuentra oro, monturas, consumibles, equipamiento y servicios ofrecidos por jugadores.",
    markets: [
      "Oro",
      "Monturas",
      "Equipo",
      "Servicios",
    ],
    badge: "Comunidad estable",
    status: "Actividad media",
    className: "wow",
  },

  "Old School RuneScape": {
    category: "Economía",
    description:
      "Comercia oro, recursos, equipamiento y servicios dentro de la economía de Gielinor.",
    markets: [
      "Oro",
      "Recursos",
      "Equipo",
      "Servicios",
    ],
    badge: "Economía activa",
    status: "Actividad media",
    className: "osrs",
  },
};

const defaultExtraData: GameExtraData = {
  category: "Economía",
  description:
    "Explora productos, monedas y servicios publicados por la comunidad.",
  markets: [
    "Objetos",
    "Monedas",
    "Servicios",
  ],
  badge: "Mercado disponible",
  status: "Actividad disponible",
  className: "default",
};

const safeGames = Array.isArray(games)
  ? games
  : [];

function parsePlayerCount(value: string) {
  const numericValue = Number(
    value.replace(/[^\d]/g, ""),
  );

  return Number.isFinite(numericValue)
    ? numericValue
    : 0;
}

export default function GamesPageClient() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<GameCategory>("Todos");

  const [sortBy, setSortBy] =
    useState<SortOption>("popular");

  const enrichedGames = useMemo<EnrichedGame[]>(() => {
    return safeGames.map((game) => ({
      ...game,
      extra:
        gameExtraData[game.name] ??
        defaultExtraData,
    }));
  }, []);

  const filteredGames = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    const results = enrichedGames.filter(
      (game) => {
        const searchableText = [
          game.name,
          game.shortName,
          game.category,
          game.extra.category,
          game.extra.description,
          ...game.extra.markets,
        ]
          .join(" ")
          .toLowerCase();

        const matchesQuery =
          normalizedQuery.length === 0 ||
          searchableText.includes(
            normalizedQuery,
          );

        const matchesCategory =
          selectedCategory === "Todos" ||
          game.extra.category ===
            selectedCategory;

        return (
          matchesQuery &&
          matchesCategory
        );
      },
    );

    if (sortBy === "name-asc") {
      return [...results].sort(
        (firstGame, secondGame) =>
          firstGame.name.localeCompare(
            secondGame.name,
          ),
      );
    }

    if (sortBy === "name-desc") {
      return [...results].sort(
        (firstGame, secondGame) =>
          secondGame.name.localeCompare(
            firstGame.name,
          ),
      );
    }

    return [...results].sort(
      (firstGame, secondGame) =>
        parsePlayerCount(
          secondGame.players,
        ) -
        parsePlayerCount(
          firstGame.players,
        ),
    );
  }, [
    enrichedGames,
    query,
    selectedCategory,
    sortBy,
  ]);

  const totalPlayers = useMemo(() => {
    return enrichedGames.reduce(
      (total, game) =>
        total +
        parsePlayerCount(game.players),
      0,
    );
  }, [enrichedGames]);

  function resetFilters() {
    setQuery("");
    setSelectedCategory("Todos");
    setSortBy("popular");
  }

  return (
    <main className="games-page">
      <PlatformHeader active="juegos" />

      <div className="games-container">
        <section className="games-hero">
          <div className="games-hero-grid" />
          <div className="games-hero-glow" />

          <div className="games-hero-copy">
            <span className="games-eyebrow">
              <Sparkles size={15} />
              Catálogo gamer
            </span>

            <h1>
              Todos tus mercados en un solo lugar.
            </h1>

            <p>
              Selecciona un videojuego,
              descubre sus categorías y entra
              directamente a las publicaciones
              disponibles.
            </p>

            <div className="games-main-search">
              <Search size={18} />

              <input
                aria-label="Buscar juegos"
                placeholder="Buscar juego, categoría u objeto..."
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
          </div>

          <div className="games-hero-stats">
            <article>
              <Gamepad2 size={20} />

              <div>
                <strong>
                  {enrichedGames.length}
                </strong>
                <span>
                  Juegos disponibles
                </span>
              </div>
            </article>

            <article>
              <UsersRound size={20} />

              <div>
                <strong>
                  {totalPlayers.toLocaleString(
                    "en-US",
                  )}
                </strong>
                <span>
                  Comerciantes demo
                </span>
              </div>
            </article>

            <article>
              <Layers3 size={20} />

              <div>
                <strong>16</strong>
                <span>
                  Categorías preparadas
                </span>
              </div>
            </article>

            <article>
              <ShieldCheck size={20} />

              <div>
                <strong>Escrow</strong>
                <span>
                  Protección planificada
                </span>
              </div>
            </article>
          </div>
        </section>

        <section className="games-toolbar">
          <div>
            <span>Biblioteca</span>

            <h2>
              {filteredGames.length}{" "}
              {filteredGames.length === 1
                ? "juego"
                : "juegos"}
            </h2>
          </div>

          <div className="games-toolbar-actions">
            <div className="games-select">
              <Layers3 size={15} />

              <select
                aria-label="Filtrar categoría"
                value={selectedCategory}
                onChange={(event) =>
                  setSelectedCategory(
                    event.target
                      .value as GameCategory,
                  )
                }
              >
                <option value="Todos">
                  Todas las categorías
                </option>

                <option value="ARPG">
                  ARPG
                </option>

                <option value="MMORPG">
                  MMORPG
                </option>

                <option value="Economía">
                  Economía
                </option>
              </select>

              <ChevronDown size={14} />
            </div>

            <div className="games-select">
              <Trophy size={15} />

              <select
                aria-label="Ordenar juegos"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(
                    event.target
                      .value as SortOption,
                  )
                }
              >
                <option value="popular">
                  Mayor actividad
                </option>

                <option value="name-asc">
                  Nombre A-Z
                </option>

                <option value="name-desc">
                  Nombre Z-A
                </option>
              </select>

              <ChevronDown size={14} />
            </div>

            <button
              className="games-reset-button"
              type="button"
              onClick={resetFilters}
            >
              Restablecer
            </button>
          </div>
        </section>

        {filteredGames.length > 0 ? (
          <section className="games-library-grid">
            {filteredGames.map((game) => (
              <article
                className={`game-library-card ${game.extra.className}`}
                key={game.id}
              >
                <div className="game-library-background">
                  <div className="game-library-grid-pattern" />
                  <div className="game-library-light" />

                  <span className="game-library-symbol">
                    {game.initials}
                  </span>

                  <div className="game-library-top">
                    <span className="game-category-badge">
                      {game.extra.category}
                    </span>

                    <span className="game-activity-badge">
                      <Clock3 size={12} />
                      {game.extra.status}
                    </span>
                  </div>

                  <div className="game-library-title">
                    <span>{game.symbol}</span>
                    <h2>{game.name}</h2>
                  </div>
                </div>

                <div className="game-library-content">
                  <div className="game-library-verification">
                    <BadgeCheck size={15} />

                    <span>
                      {game.extra.badge}
                    </span>
                  </div>

                  <p>
                    {game.extra.description}
                  </p>

                  <div className="game-market-tags">
                    {game.extra.markets.map(
                      (market) => (
                        <span key={market}>
                          {market}
                        </span>
                      ),
                    )}
                  </div>

                  <div className="game-library-metrics">
                    <article>
                      <UsersRound size={16} />

                      <div>
                        <strong>
                          {game.players}
                        </strong>
                        <span>
                          Comerciantes
                        </span>
                      </div>
                    </article>

                    <article>
                      <Store size={16} />

                      <div>
                        <strong>
                          {
                            game.extra.markets
                              .length
                          }
                        </strong>
                        <span>
                          Mercados
                        </span>
                      </div>
                    </article>
                  </div>

                  <Link
                    className="game-market-link"
                    href={`/mercado?juego=${encodeURIComponent(
                      game.name,
                    )}`}
                  >
                    Explorar mercado
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="games-empty-state">
            <Gamepad2 size={40} />

            <h3>
              No encontramos videojuegos
            </h3>

            <p>
              Cambia la búsqueda o vuelve a
              mostrar todo el catálogo.
            </p>

            <button
              type="button"
              onClick={resetFilters}
            >
              Mostrar todos los juegos
            </button>
          </section>
        )}

        <section className="games-bottom-banner">
          <div>
            <ShieldCheck size={24} />

            <div>
              <strong>
                Añadiremos nuevos juegos
                progresivamente
              </strong>

              <span>
                La primera versión se concentrará
                en pocos mercados para asegurar
                actividad, seguridad y liquidez.
              </span>
            </div>
          </div>

          <Link href="/mercado">
            Ver todo el mercado
          </Link>
        </section>
      </div>
    </main>
  );
}