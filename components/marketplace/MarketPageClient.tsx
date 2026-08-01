"use client";

import PlatformHeader from "@/components/layout/PlatformHeader";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  BadgeCheck,
  ChevronDown,
  Crown,
  Gamepad2,
  Grid3X3,
  PackageSearch,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

import ProductCard from "@/components/ui/ProductCard";
import ProductQuickView from "@/components/marketplace/ProductQuickView";

import { createClient } from "@/lib/supabase/client";

import {
  games,
  offers,
  type ItemIconName,
  type ItemTheme,
  type MarketplaceProduct,
} from "@/data/mockData";

type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "name";

type MarketPageClientProps = {
  initialGame?: string;
};

type DatabaseProductRow = {
  id: string;
  user_id: string;
  seller_name: string;
  game: string;
  title: string;
  category: string;
  rarity: string;
  price: number | string;
  description: string;
  delivery: string;
  platform: string;
  stock: number;
  image_url: string | null;
  status: string;
  created_at: string;
};

const categoryLabels: Record<
  ItemIconName,
  string
> = {
  sword: "Armas",
  shield: "Armaduras",
  gem: "Monedas",
  crown: "Monturas",
};

const categoryThemes: Record<
  ItemIconName,
  ItemTheme
> = {
  sword: "item-fire",
  shield: "item-void",
  gem: "item-arcane",
  crown: "item-nature",
};

const safeOffers = Array.isArray(offers)
  ? offers
  : [];

const safeGames = Array.isArray(games)
  ? games
  : [];

function getPriceValue(price: string) {
  const numericPrice = Number(
    price
      .replace("$", "")
      .replace(",", ""),
  );

  return Number.isFinite(numericPrice)
    ? numericPrice
    : 0;
}

function formatDatabasePrice(
  value: number | string,
) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return "$0.00";
  }

  return `$${numericValue.toFixed(2)}`;
}

function isItemIconName(
  value: string,
): value is ItemIconName {
  return (
    value === "sword" ||
    value === "shield" ||
    value === "gem" ||
    value === "crown"
  );
}

function getSellerInitials(
  sellerName: string,
) {
  const nameParts = sellerName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (nameParts.length >= 2) {
    return `${nameParts[0][0]}${nameParts[1][0]}`
      .toUpperCase();
  }

  return sellerName
    .slice(0, 2)
    .toUpperCase();
}

function mapDatabaseProduct(
  product: DatabaseProductRow,
): MarketplaceProduct {
  const icon: ItemIconName =
    isItemIconName(product.category)
      ? product.category
      : "gem";

  /*
   * Algunos campos adicionales mantienen
   * compatibilidad visual con ProductCard
   * y ProductQuickView.
   */
  return {
    id: product.id,
    name: product.title,
    game: product.game,
    seller: product.seller_name,
    rarity: product.rarity,
    price: formatDatabasePrice(
      product.price,
    ),
    discount: "Nuevo",
    delivery: product.delivery,
    icon,
    theme: categoryThemes[icon],

    description:
      product.description ||
      "Publicación creada por un usuario de D2JPS.",

    platform:
      product.platform || "PC",

    stock:
      product.stock || 1,

    sellerInitials:
      getSellerInitials(
        product.seller_name,
      ),

    rating: 5,
    reviews: 0,
    sellerRating: 5,
    sellerSales: 0,
    sellerSuccess: 100,

    imageUrl:
      product.image_url ?? "",

    createdAt:
      product.created_at,

    isDatabaseProduct: true,
  } as unknown as MarketplaceProduct;
}

function getReadableLoadError(
  message: string,
) {
  const normalizedMessage =
    message.toLowerCase();

  if (
    normalizedMessage.includes(
      "row-level security",
    )
  ) {
    return "Supabase bloqueó la lectura de productos. Revisa las políticas RLS.";
  }

  if (
    normalizedMessage.includes(
      "permission denied",
    )
  ) {
    return "La aplicación no tiene permiso para leer la tabla products.";
  }

  if (
    normalizedMessage.includes(
      "failed to fetch",
    ) ||
    normalizedMessage.includes(
      "network",
    )
  ) {
    return "No fue posible conectar con Supabase.";
  }

  return "No fue posible cargar las publicaciones reales.";
}

export default function MarketPageClient({
  initialGame = "Todos",
}: MarketPageClientProps) {
  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const validInitialGame =
    safeGames.some(
      (game) =>
        game.name === initialGame,
    )
      ? initialGame
      : "Todos";

  const [query, setQuery] =
    useState("");

  const [
    selectedGame,
    setSelectedGame,
  ] = useState(validInitialGame);

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState("Todas");

  const [
    selectedRarity,
    setSelectedRarity,
  ] = useState("Todas");

  const [
    databaseProducts,
    setDatabaseProducts,
  ] = useState<MarketplaceProduct[]>(
    [],
  );

  const [
    isLoadingProducts,
    setIsLoadingProducts,
  ] = useState(true);

  const [
    productsError,
    setProductsError,
  ] = useState("");

  const [
    maximumPrice,
    setMaximumPrice,
  ] = useState(150);

  const [
    hasChangedMaximumPrice,
    setHasChangedMaximumPrice,
  ] = useState(false);

  const [sortBy, setSortBy] =
    useState<SortOption>("featured");

  const [
    activeProduct,
    setActiveProduct,
  ] =
    useState<MarketplaceProduct | null>(
      null,
    );

  const [toast, setToast] =
    useState("");

  /*
   * Los productos reales aparecen primero.
   * Después se muestran los productos demo.
   */
  const allProducts = useMemo(
    () => [
      ...databaseProducts,
      ...safeOffers,
    ],
    [databaseProducts],
  );

  const availableGameNames =
    useMemo(() => {
      return Array.from(
        new Set([
          ...safeGames.map(
            (game) => game.name,
          ),
          ...databaseProducts.map(
            (product) =>
              product.game,
          ),
        ]),
      ).filter(Boolean);
    }, [databaseProducts]);

  const maximumCatalogPrice =
    useMemo(() => {
      const highestPrice = Math.max(
        0,
        ...allProducts.map(
          (product) =>
            getPriceValue(
              product.price,
            ),
        ),
      );

      return Math.max(
        150,
        Math.ceil(
          highestPrice / 25,
        ) * 25,
      );
    }, [allProducts]);

  const rarities = useMemo(() => {
    return [
      "Todas",
      ...Array.from(
        new Set(
          allProducts.map(
            (product) =>
              product.rarity,
          ),
        ),
      ),
    ];
  }, [allProducts]);

  const uniqueSellerCount =
    useMemo(() => {
      return new Set(
        allProducts.map(
          (product) =>
            product.seller,
        ),
      ).size;
    }, [allProducts]);

  /*
   * Cargar productos publicados desde
   * Supabase al entrar a Mercado.
   */
  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      setIsLoadingProducts(true);
      setProductsError("");

      const {
        data,
        error,
      } = await supabase
        .from("products")
        .select(`
          id,
          user_id,
          seller_name,
          game,
          title,
          category,
          rarity,
          price,
          description,
          delivery,
          platform,
          stock,
          image_url,
          status,
          created_at
        `)
        .eq("status", "published")
        .order(
          "created_at",
          {
            ascending: false,
          },
        );

      if (!isMounted) {
        return;
      }

      if (error) {
        console.error(
          "ERROR CARGANDO PRODUCTOS:",
          {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint,
          },
        );

        const readableError =
          getReadableLoadError(
            error.message,
          );

        setProductsError(
          readableError,
        );

        setToast(
          readableError,
        );

        setIsLoadingProducts(false);
        return;
      }

      const safeData =
        Array.isArray(data)
          ? (data as DatabaseProductRow[])
          : [];

      const mappedProducts =
        safeData.map(
          mapDatabaseProduct,
        );

      setDatabaseProducts(
        mappedProducts,
      );

      setIsLoadingProducts(false);
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  /*
   * Ajustar automáticamente el rango
   * máximo cuando llegan productos reales.
   */
  useEffect(() => {
    if (hasChangedMaximumPrice) {
      return;
    }

    setMaximumPrice(
      maximumCatalogPrice,
    );
  }, [
    hasChangedMaximumPrice,
    maximumCatalogPrice,
  ]);

  const filteredProducts =
    useMemo(() => {
      const normalizedQuery =
        query
          .trim()
          .toLowerCase();

      const results =
        allProducts.filter(
          (product) => {
            const productCategory =
              categoryLabels[
                product.icon
              ];

            const searchableContent =
              [
                product.name,
                product.game,
                product.seller,
                product.rarity,
                productCategory,
              ]
                .join(" ")
                .toLowerCase();

            const matchesQuery =
              normalizedQuery.length ===
                0 ||
              searchableContent.includes(
                normalizedQuery,
              );

            const matchesGame =
              selectedGame ===
                "Todos" ||
              product.game ===
                selectedGame;

            const matchesCategory =
              selectedCategory ===
                "Todas" ||
              productCategory ===
                selectedCategory;

            const matchesRarity =
              selectedRarity ===
                "Todas" ||
              product.rarity ===
                selectedRarity;

            const matchesPrice =
              getPriceValue(
                product.price,
              ) <= maximumPrice;

            return (
              matchesQuery &&
              matchesGame &&
              matchesCategory &&
              matchesRarity &&
              matchesPrice
            );
          },
        );

      if (sortBy === "price-asc") {
        return [...results].sort(
          (
            firstProduct,
            secondProduct,
          ) =>
            getPriceValue(
              firstProduct.price,
            ) -
            getPriceValue(
              secondProduct.price,
            ),
        );
      }

      if (
        sortBy === "price-desc"
      ) {
        return [...results].sort(
          (
            firstProduct,
            secondProduct,
          ) =>
            getPriceValue(
              secondProduct.price,
            ) -
            getPriceValue(
              firstProduct.price,
            ),
        );
      }

      if (sortBy === "name") {
        return [...results].sort(
          (
            firstProduct,
            secondProduct,
          ) =>
            firstProduct.name.localeCompare(
              secondProduct.name,
              "es",
            ),
        );
      }

      return results;
    }, [
      allProducts,
      maximumPrice,
      query,
      selectedCategory,
      selectedGame,
      selectedRarity,
      sortBy,
    ]);

  const activeFilterCount = [
    query.trim().length > 0,
    selectedGame !== "Todos",
    selectedCategory !== "Todas",
    selectedRarity !== "Todas",
    maximumPrice <
      maximumCatalogPrice,
  ].filter(Boolean).length;

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer =
      window.setTimeout(() => {
        setToast("");
      }, 3200);

    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  function resetFilters() {
    setQuery("");
    setSelectedGame("Todos");
    setSelectedCategory("Todas");
    setSelectedRarity("Todas");

    setHasChangedMaximumPrice(
      false,
    );

    setMaximumPrice(
      maximumCatalogPrice,
    );

    setSortBy("featured");
  }

  function showFutureSection(
    section: string,
  ) {
    setToast(
      `${section} será construida como una sección independiente en esta etapa.`,
    );
  }

  function handleOpenProduct(
    product: MarketplaceProduct,
  ) {
    setActiveProduct(product);
  }

  function handleBuyProduct() {
    setActiveProduct(null);

    setToast(
      "Compra simulada correctamente. El checkout real se añadirá más adelante.",
    );
  }

  return (
    <main className="market-page">
      <PlatformHeader
        active="mercado"
        onSupport={() =>
          showFutureSection(
            "Soporte",
          )
        }
      />

      <div className="market-container">
        <section className="market-hero">
          <div className="market-hero-grid" />
          <div className="market-hero-glow" />

          <div className="market-hero-content">
            <span className="market-eyebrow">
              <Sparkles size={15} />
              Mercado beta
            </span>

            <h1>
              Encuentra el objeto que
              necesita tu próximo
              personaje.
            </h1>

            <p>
              Explora publicaciones,
              compara precios y revisa la
              reputación del vendedor
              antes de iniciar una
              operación.
            </p>

            <div className="market-main-search">
              <Search size={19} />

              <input
                value={query}
                onChange={(event) =>
                  setQuery(
                    event.target.value,
                  )
                }
                placeholder="Buscar objeto, juego, vendedor o rareza..."
                aria-label="Buscar productos"
              />

              {query.length > 0 && (
                <button
                  type="button"
                  aria-label="Limpiar búsqueda"
                  onClick={() =>
                    setQuery("")
                  }
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>

          <div className="market-hero-summary">
            <article>
              <PackageSearch
                size={19}
              />

              <div>
                <strong>
                  {allProducts.length}
                </strong>

                <span>
                  Publicaciones disponibles
                </span>
              </div>
            </article>

            <article>
              <Gamepad2 size={19} />

              <div>
                <strong>
                  {
                    availableGameNames
                      .length
                  }
                </strong>

                <span>
                  Juegos disponibles
                </span>
              </div>
            </article>

            <article>
              <BadgeCheck size={19} />

              <div>
                <strong>
                  {uniqueSellerCount}
                </strong>

                <span>
                  Vendedores
                </span>
              </div>
            </article>

            <article>
              <ShieldCheck
                size={19}
              />

              <div>
                <strong>
                  Escrow
                </strong>

                <span>
                  Protección planificada
                </span>
              </div>
            </article>
          </div>
        </section>

        <section className="market-content-layout">
          <aside className="market-filter-panel">
            <div className="market-filter-heading">
              <div>
                <SlidersHorizontal
                  size={18}
                />

                <h2>Filtros</h2>
              </div>

              {activeFilterCount >
                0 && (
                <span>
                  {activeFilterCount}
                </span>
              )}
            </div>

            <div className="market-filter-group">
              <label htmlFor="market-game">
                Juego
              </label>

              <div className="market-select-wrapper">
                <select
                  id="market-game"
                  value={selectedGame}
                  onChange={(event) =>
                    setSelectedGame(
                      event.target.value,
                    )
                  }
                >
                  <option value="Todos">
                    Todos los juegos
                  </option>

                  {availableGameNames.map(
                    (gameName) => (
                      <option
                        key={gameName}
                        value={gameName}
                      >
                        {gameName}
                      </option>
                    ),
                  )}
                </select>

                <ChevronDown
                  size={15}
                />
              </div>
            </div>

            <div className="market-filter-group">
              <span className="market-filter-label">
                Tipo de producto
              </span>

              <div className="market-category-list">
                {[
                  "Todas",
                  "Armas",
                  "Armaduras",
                  "Monedas",
                  "Monturas",
                ].map((category) => (
                  <button
                    className={
                      selectedCategory ===
                      category
                        ? "active"
                        : ""
                    }
                    key={category}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(
                        category,
                      )
                    }
                  >
                    <span>
                      {category ===
                        "Todas" &&
                        "🎮"}

                      {category ===
                        "Armas" &&
                        "⚔️"}

                      {category ===
                        "Armaduras" &&
                        "🛡️"}

                      {category ===
                        "Monedas" &&
                        "💎"}

                      {category ===
                        "Monturas" &&
                        "👑"}
                    </span>

                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="market-filter-group">
              <label htmlFor="market-rarity">
                Rareza
              </label>

              <div className="market-select-wrapper">
                <select
                  id="market-rarity"
                  value={
                    selectedRarity
                  }
                  onChange={(event) =>
                    setSelectedRarity(
                      event.target.value,
                    )
                  }
                >
                  {rarities.map(
                    (rarity) => (
                      <option
                        key={rarity}
                        value={rarity}
                      >
                        {rarity}
                      </option>
                    ),
                  )}
                </select>

                <ChevronDown
                  size={15}
                />
              </div>
            </div>

            <div className="market-filter-group">
              <div className="market-price-heading">
                <label htmlFor="market-price">
                  Precio máximo
                </label>

                <strong>
                  $
                  {maximumPrice.toFixed(
                    0,
                  )}
                </strong>
              </div>

              <input
                className="market-price-range"
                id="market-price"
                type="range"
                min="0"
                max={
                  maximumCatalogPrice
                }
                step="5"
                value={maximumPrice}
                onChange={(event) => {
                  setHasChangedMaximumPrice(
                    true,
                  );

                  setMaximumPrice(
                    Number(
                      event.target
                        .value,
                    ),
                  );
                }}
              />

              <div className="market-price-scale">
                <span>$0</span>

                <span>
                  $
                  {
                    maximumCatalogPrice
                  }
                </span>
              </div>
            </div>

            <div className="market-filter-security">
              <ShieldCheck
                size={20}
              />

              <div>
                <strong>
                  Compra protegida
                </strong>

                <span>
                  La protección real se
                  activará al integrar los
                  pagos.
                </span>
              </div>
            </div>

            <button
              className="market-reset-button"
              type="button"
              disabled={
                activeFilterCount === 0
              }
              onClick={resetFilters}
            >
              Restablecer filtros
            </button>
          </aside>

          <section className="market-results">
            <div className="market-results-toolbar">
              <div>
                <span>
                  {isLoadingProducts
                    ? "Cargando catálogo"
                    : databaseProducts
                          .length > 0
                      ? `${databaseProducts.length} publicación real`
                      : "Catálogo"}
                </span>

                <h2>
                  {isLoadingProducts
                    ? "Cargando..."
                    : `${filteredProducts.length} ${
                        filteredProducts.length ===
                        1
                          ? "resultado"
                          : "resultados"
                      }`}
                </h2>
              </div>

              <div className="market-toolbar-actions">
                <div className="market-grid-indicator">
                  <Grid3X3
                    size={16}
                  />
                </div>

                <div className="market-sort-select">
                  <Zap size={15} />

                  <select
                    aria-label="Ordenar productos"
                    value={sortBy}
                    onChange={(event) =>
                      setSortBy(
                        event.target
                          .value as SortOption,
                      )
                    }
                  >
                    <option value="featured">
                      Destacados
                    </option>

                    <option value="price-asc">
                      Precio: menor a mayor
                    </option>

                    <option value="price-desc">
                      Precio: mayor a menor
                    </option>

                    <option value="name">
                      Nombre A-Z
                    </option>
                  </select>

                  <ChevronDown
                    size={14}
                  />
                </div>
              </div>
            </div>

            {productsError && (
              <div className="market-empty-state">
                <PackageSearch
                  size={34}
                />

                <h3>
                  No se cargaron los productos
                  reales
                </h3>

                <p>
                  {productsError} Los productos
                  de demostración continúan
                  disponibles.
                </p>
              </div>
            )}

            {filteredProducts.length >
            0 ? (
              <div className="market-products-grid">
                {filteredProducts.map(
                  (product) => (
                    <ProductCard
                      key={String(
                        product.id,
                      )}
                      product={product}
                      onOpen={
                        handleOpenProduct
                      }
                    />
                  ),
                )}
              </div>
            ) : (
              !isLoadingProducts && (
                <div className="market-empty-state">
                  <PackageSearch
                    size={38}
                  />

                  <h3>
                    No encontramos
                    publicaciones
                  </h3>

                  <p>
                    Cambia los filtros o
                    realiza una búsqueda
                    diferente.
                  </p>

                  <button
                    type="button"
                    onClick={
                      resetFilters
                    }
                  >
                    Mostrar todo el mercado
                  </button>
                </div>
              )
            )}
          </section>
        </section>

        <section className="market-bottom-banner">
          <div>
            <Crown size={24} />

            <div>
              <strong>
                ¿No encuentras lo que
                buscas?
              </strong>

              <span>
                Más adelante podrás crear
                una solicitud para que los
                vendedores te envíen
                ofertas.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              showFutureSection(
                "Solicitudes de compra",
              )
            }
          >
            Crear solicitud
          </button>
        </section>
      </div>

      {activeProduct && (
        <ProductQuickView
          product={activeProduct}
          onClose={() =>
            setActiveProduct(null)
          }
          onBuy={handleBuyProduct}
        />
      )}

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