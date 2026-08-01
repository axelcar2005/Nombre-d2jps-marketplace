export type ItemIconName =
  | "sword"
  | "shield"
  | "gem"
  | "crown";

export type ItemTheme =
  | "item-fire"
  | "item-void"
  | "item-arcane"
  | "item-nature";

export type GameTheme =
  | "game-diablo"
  | "game-poe"
  | "game-wow"
  | "game-runescape";

export type ActivityTone = "positive" | "negative";

export type MarketplaceProduct = {
  id: number;
  name: string;
  game: string;
  price: string;
  discount: string;
  seller: string;
  rarity: string;
  delivery: string;
  description: string;
  platform: string;
  stock: string;
  icon: ItemIconName;
  theme: ItemTheme;
};

export type MarketplaceGame = {
  id: number;
  name: string;
  shortName: string;
  players: string;
  category: string;
  initials: string;
  theme: GameTheme;
  symbol: string;
};

export const offers: MarketplaceProduct[] = [
  {
    id: 1,
    name: "Grief Phase Blade",
    game: "Diablo II: Resurrected",
    price: "$18.50",
    discount: "-12%",
    seller: "LadderGod",
    rarity: "Legendario",
    delivery: "Entrega aproximada: 5 min",
    description:
      "Espada preparada para personajes de alto nivel. La operación se realiza dentro del juego después de confirmar el pedido.",
    platform: "PC",
    stock: "Disponible",
    icon: "sword",
    theme: "item-fire",
  },
  {
    id: 2,
    name: "Enigma Mage Plate",
    game: "Diablo II: Resurrected",
    price: "$24.90",
    discount: "-8%",
    seller: "D2Trader",
    rarity: "Único",
    delivery: "Entrega aproximada: 10 min",
    description:
      "Armadura Enigma preparada en una Mage Plate. El vendedor coordina la partida privada para realizar la entrega.",
    platform: "PC",
    stock: "2 disponibles",
    icon: "shield",
    theme: "item-void",
  },
  {
    id: 3,
    name: "Mirror of Kalandra",
    game: "Path of Exile 2",
    price: "$42.00",
    discount: "-10%",
    seller: "ExileVault",
    rarity: "Reliquia",
    delivery: "Entrega inmediata",
    description:
      "Moneda extremadamente rara del mercado de Path of Exile. Entrega rápida mediante intercambio directo.",
    platform: "PC",
    stock: "Disponible",
    icon: "gem",
    theme: "item-arcane",
  },
  {
    id: 4,
    name: "Spectral Tiger",
    game: "World of Warcraft",
    price: "$125.00",
    discount: "-6%",
    seller: "AzerothMarket",
    rarity: "Épico",
    delivery: "Entrega aproximada: 15 min",
    description:
      "Montura de colección para World of Warcraft. El vendedor entregará el objeto siguiendo el método acordado.",
    platform: "PC",
    stock: "1 disponible",
    icon: "crown",
    theme: "item-nature",
  },
];

export const games: MarketplaceGame[] = [
  {
    id: 1,
    name: "Diablo II: Resurrected",
    shortName: "Diablo II",
    players: "12,345",
    category: "Objetos y runas",
    initials: "DII",
    theme: "game-diablo",
    symbol: "🔥",
  },
  {
    id: 2,
    name: "Path of Exile 2",
    shortName: "Path of Exile 2",
    players: "8,765",
    category: "Monedas y equipo",
    initials: "POE",
    theme: "game-poe",
    symbol: "🌀",
  },
  {
    id: 3,
    name: "World of Warcraft",
    shortName: "World of Warcraft",
    players: "5,432",
    category: "Oro y monturas",
    initials: "WOW",
    theme: "game-wow",
    symbol: "🦁",
  },
  {
    id: 4,
    name: "Old School RuneScape",
    shortName: "Old School RuneScape",
    players: "4,921",
    category: "Oro y objetos",
    initials: "OSRS",
    theme: "game-runescape",
    symbol: "🪙",
  },
];

export const stats = [
  {
    id: 1,
    value: "4",
    label: "Juegos iniciales",
  },
  {
    id: 2,
    value: "16",
    label: "Categorías preparadas",
  },
  {
    id: 3,
    value: "24/7",
    label: "Mercado disponible",
  },
  {
    id: 4,
    value: "Escrow",
    label: "Protección planificada",
  },
  {
    id: 5,
    value: "Beta",
    label: "Versión del proyecto",
  },
];

export const activities = [
  {
    id: 1,
    title: "Compra de demostración",
    product: "Grief Phase Blade",
    amount: "-$18.50",
    tone: "negative" as ActivityTone,
    symbol: "−",
  },
  {
    id: 2,
    title: "Venta de demostración",
    product: "Enigma Mage Plate",
    amount: "+$24.90",
    tone: "positive" as ActivityTone,
    symbol: "+",
  },
  {
    id: 3,
    title: "Oferta recibida",
    product: "Mirror of Kalandra",
    amount: "+$42.00",
    tone: "positive" as ActivityTone,
    symbol: "+",
  },
];

export const sellers = [
  {
    id: 1,
    name: "LadderGod",
    sales: "2,345 operaciones",
    rating: "5.0",
  },
  {
    id: 2,
    name: "D2Trader",
    sales: "1,987 operaciones",
    rating: "4.9",
  },
  {
    id: 3,
    name: "ExileVault",
    sales: "1,654 operaciones",
    rating: "4.9",
  },
  {
    id: 4,
    name: "AzerothMarket",
    sales: "1,234 operaciones",
    rating: "4.8",
  },
];