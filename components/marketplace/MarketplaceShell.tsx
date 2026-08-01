"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import FeaturedOffers from "@/components/home/FeaturedOffers";
import HeroSection from "@/components/home/HeroSection";
import PopularGames from "@/components/home/PopularGames";
import StatsSection from "@/components/home/StatsSection";
import TrustSection from "@/components/home/TrustSection";

import Navbar from "@/components/layout/Navbar";
import RightPanel from "@/components/layout/RightPanel";
import Sidebar from "@/components/layout/Sidebar";

import ProductQuickView from "@/components/marketplace/ProductQuickView";

import {
  games,
  offers,
  type MarketplaceProduct,
} from "@/data/mockData";

const safeOffers = Array.isArray(offers)
  ? offers
  : [];

const safeGames = Array.isArray(games)
  ? games
  : [];

export default function MarketplaceShell() {
  const router = useRouter();

  const [query, setQuery] = useState("");

  const [selectedGame, setSelectedGame] =
    useState("Todos");

  const [activeProduct, setActiveProduct] =
    useState<MarketplaceProduct | null>(null);

  const [toast, setToast] = useState("");

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    return safeOffers.filter((product) => {
      const matchesGame =
        selectedGame === "Todos" ||
        product.game === selectedGame;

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
        searchableText.includes(normalizedQuery);

      return matchesGame && matchesQuery;
    });
  }, [query, selectedGame]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setToast("");
    }, 2800);

    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  function scrollToSection(sectionId: string) {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  function openMarket() {
    router.push("/mercado");
  }

  function openSell() {
    router.push("/vender");
  }

  function openTransactions() {
    router.push("/transacciones");
  }

  function openGames() {
    router.push("/juegos");
  }

  function openWallet() {
    router.push("/wallet");
  }
  function openFavorites() {
  router.push("/favoritos");
}
function openMessages() {
  router.push("/mensajes");
}
function openReputation() {
  router.push("/reputacion");
}
function openSupport() {
  router.push("/soporte");
}
function openProfile() {
  router.push("/perfil");
}
  function showFutureSection(section: string) {
    const labels: Record<string, string> = {
      soporte:
        "La sección de Soporte será construida próximamente.",

      favoritos:
        "La sección de Favoritos será creada próximamente.",

      mensajes:
        "El sistema de mensajes será añadido posteriormente.",

      reputacion:
        "La sección de reputación será creada en la Etapa 2.",

      perfil:
        "El perfil completo será creado en la Etapa 2.",

      notificaciones:
        "No tienes notificaciones nuevas en esta demostración.",

      guia:
        "La guía rápida será añadida cuando terminemos las secciones.",

      actividad:
        "La actividad mostrada es información de demostración.",

      ranking:
        "El ranking completo será creado como una sección independiente.",
    };

    setToast(
      labels[section] ??
        "Esta función será añadida próximamente.",
    );
  }

  function handleNavigate(section: string) {
    if (section === "inicio") {
      scrollToSection("inicio");
      return;
    }

    if (section === "mercado") {
      openMarket();
      return;
    }

    if (section === "vender") {
      openSell();
      return;
    }

    if (section === "transacciones") {
      openTransactions();
      return;
    }

    if (section === "juegos") {
      openGames();
      return;
    }

    if (section === "wallet") {
      openWallet();
      return;
    }
    if (section === "favoritos") {
  openFavorites();
  return;
}
if (section === "mensajes") {
  openMessages();
  return;
}
if (section === "reputacion") {
  openReputation();
  return;
}
if (section === "soporte") {
  openSupport();
  return;
}
if (section === "perfil") {
  openProfile();
  return;
}


    showFutureSection(section);
  }

  function handleRightPanelAction(section: string) {
    const walletActions = [
      "wallet",
      "depositar",
      "retirar",
      "movimientos",
    ];

    if (walletActions.includes(section)) {
      openWallet();
      return;
    }

    showFutureSection(section);
  }

  function handleSelectGame(game: string) {
    setSelectedGame(game);
    setQuery("");

    window.requestAnimationFrame(() => {
      scrollToSection("mercado");
    });
  }

  function clearFilters() {
    setSelectedGame("Todos");
    setQuery("");
  }

  function handleBuyProduct() {
    setActiveProduct(null);

    setToast(
      "Compra simulada correctamente. El checkout real se añadirá más adelante.",
    );
  }

  return (
    <main className="app-shell">
      <Navbar
        query={query}
        onQueryChange={setQuery}
        onNavigate={handleNavigate}
      />

      <Sidebar
        selectedGame={selectedGame}
        onSelectGame={handleSelectGame}
        onNavigate={handleNavigate}
      />

      <section className="content">
        <HeroSection
          onExplore={openMarket}
          onSell={openSell}
        />

        <StatsSection />

        <FeaturedOffers
          products={filteredProducts}
          selectedGame={selectedGame}
          query={query}
          onOpenProduct={setActiveProduct}
          onClearFilters={clearFilters}
          onExploreMarket={openMarket}
        />

        <PopularGames
          games={safeGames}
          selectedGame={selectedGame}
          onSelectGame={handleSelectGame}
        />

        <TrustSection />
      </section>

      <RightPanel
        onDemoAction={handleRightPanelAction}
      />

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
        <div className="marketplace-toast">
          <span>✓</span>

          <p>{toast}</p>
        </div>
      )}
    </main>
  );
}