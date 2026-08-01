import { notFound } from "next/navigation";

import ProductDetailsPage from "@/components/marketplace/ProductDetailsPage";

import { createClient } from "@/lib/supabase/server";

import {
  offers,
  type ItemIconName,
  type ItemTheme,
  type MarketplaceProduct,
} from "@/data/mockData";

type ProductPageProps = {
  params: Promise<{
    id: string;
  }>;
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
  updated_at: string;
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

const safeOffers = Array.isArray(offers)
  ? offers
  : [];

const categoryThemes: Record<
  ItemIconName,
  ItemTheme
> = {
  sword: "item-fire",
  shield: "item-void",
  gem: "item-arcane",
  crown: "item-nature",
};

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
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

function formatPrice(
  value: number | string,
) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return "$0.00";
  }

  return `$${numericValue.toFixed(2)}`;
}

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

function mapDatabaseProduct(
  row: DatabaseProductRow,
): MarketplaceProduct {
  const icon: ItemIconName =
    isItemIconName(row.category)
      ? row.category
      : "gem";

  const mappedProduct: ProductWithDatabaseData =
    {
      id: row.id,
      name: row.title,
      game: row.game,
      seller: row.seller_name,
      rarity: row.rarity,
      price: formatPrice(row.price),
      discount: "Nuevo",
      delivery: row.delivery,
      icon,
      theme: categoryThemes[icon],
      description: row.description,
      platform: row.platform,
      stock: row.stock,

      userId: row.user_id,
      imageUrl: row.image_url ?? "",
      createdAt: row.created_at,
      isDatabaseProduct: true,

      sellerInitials:
        getSellerInitials(
          row.seller_name,
        ),

      rating: 0,
      reviews: 0,
      sellerRating: 0,
      sellerSales: 0,
      sellerSuccess: 0,
    } as unknown as ProductWithDatabaseData;

  return mappedProduct;
}

function addFallbackProducts(
  currentProduct: MarketplaceProduct,
  currentRelatedProducts: MarketplaceProduct[],
) {
  const completedProducts = [
    ...currentRelatedProducts,
  ];

  const usedIds = new Set(
    completedProducts.map((product) =>
      String(product.id),
    ),
  );

  usedIds.add(
    String(currentProduct.id),
  );

  const preferredFallbacks =
    safeOffers.filter(
      (product) =>
        product.game ===
          currentProduct.game &&
        !usedIds.has(
          String(product.id),
        ),
    );

  const remainingFallbacks =
    safeOffers.filter(
      (product) =>
        !usedIds.has(
          String(product.id),
        ),
    );

  for (const product of [
    ...preferredFallbacks,
    ...remainingFallbacks,
  ]) {
    if (
      completedProducts.length >= 3
    ) {
      break;
    }

    if (
      usedIds.has(
        String(product.id),
      )
    ) {
      continue;
    }

    completedProducts.push(product);

    usedIds.add(
      String(product.id),
    );
  }

  return completedProducts.slice(0, 3);
}

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { id } = await params;

  /*
   * Primero comprobamos si pertenece
   * a los productos de demostración.
   */
  const demoProduct =
    safeOffers.find(
      (currentProduct) =>
        String(currentProduct.id) === id,
    );

  if (demoProduct) {
    const relatedProducts =
      safeOffers
        .filter(
          (relatedProduct) =>
            String(
              relatedProduct.id,
            ) !==
            String(
              demoProduct.id,
            ),
        )
        .slice(0, 3);

    return (
      <ProductDetailsPage
        product={demoProduct}
        relatedProducts={
          relatedProducts
        }
      />
    );
  }

  /*
   * Los productos reales utilizan UUID.
   * Evitamos consultar Supabase con un
   * identificador inválido.
   */
  if (!isUuid(id)) {
    notFound();
  }

  const supabase =
    await createClient();

  const {
    data: productRow,
    error: productError,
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
      created_at,
      updated_at
    `)
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (productError) {
    console.error(
      "Error cargando el producto:",
      {
        message:
          productError.message,
        code: productError.code,
        details:
          productError.details,
        hint: productError.hint,
      },
    );

    notFound();
  }

  if (!productRow) {
    notFound();
  }

  const product =
    mapDatabaseProduct(
      productRow as DatabaseProductRow,
    );

  /*
   * Buscamos primero productos reales
   * relacionados del mismo juego.
   */
  const {
    data: relatedRows,
    error: relatedError,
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
      created_at,
      updated_at
    `)
    .eq("status", "published")
    .eq(
      "game",
      productRow.game,
    )
    .neq("id", id)
    .order("created_at", {
      ascending: false,
    })
    .limit(3);

  if (relatedError) {
    console.error(
      "Error cargando productos relacionados:",
      {
        message:
          relatedError.message,
        code: relatedError.code,
        details:
          relatedError.details,
        hint: relatedError.hint,
      },
    );
  }

  const databaseRelatedProducts =
    Array.isArray(relatedRows)
      ? (
          relatedRows as DatabaseProductRow[]
        ).map(
          mapDatabaseProduct,
        )
      : [];

  const relatedProducts =
    addFallbackProducts(
      product,
      databaseRelatedProducts,
    );

  return (
    <ProductDetailsPage
      product={product}
      relatedProducts={
        relatedProducts
      }
    />
  );
}