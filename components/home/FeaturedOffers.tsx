import ProductCard from "@/components/ui/ProductCard";
import SectionHeader from "@/components/ui/SectionHeader";

import type {
  MarketplaceProduct,
} from "@/data/mockData";

type FeaturedOffersProps = {
  products: MarketplaceProduct[];
  selectedGame: string;
  query: string;
  onOpenProduct: (
    product: MarketplaceProduct,
  ) => void;
  onClearFilters: () => void;
  onExploreMarket: () => void;
};

export default function FeaturedOffers({
  products,
  selectedGame,
  query,
  onOpenProduct,
  onClearFilters,
  onExploreMarket,
}: FeaturedOffersProps) {
  const safeProducts = Array.isArray(products)
    ? products
    : [];

  const hasFilters =
    selectedGame !== "Todos" ||
    query.trim().length > 0;

  return (
    <section
      className="section-block"
      id="mercado"
    >
      <SectionHeader
        icon="🔥"
        title={
          selectedGame === "Todos"
            ? "Ofertas destacadas"
            : selectedGame
        }
        actionLabel={
          hasFilters
            ? "Limpiar filtros"
            : "Explorar mercado"
        }
        onAction={
          hasFilters
            ? onClearFilters
            : onExploreMarket
        }
      />

      {safeProducts.length > 0 ? (
        <div className="offers-grid">
          {safeProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpen={onOpenProduct}
            />
          ))}
        </div>
      ) : (
        <div className="empty-market-state">
          <span>🔎</span>

          <h3>No encontramos resultados</h3>

          <p>
            Prueba otra búsqueda o vuelve a mostrar
            todos los juegos.
          </p>

          <button
            type="button"
            onClick={onClearFilters}
          >
            Limpiar búsqueda
          </button>
        </div>
      )}
    </section>
  );
}