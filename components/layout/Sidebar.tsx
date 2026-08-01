import {
  ChevronRight,
  CircleHelp,
  Heart,
  Home,
  MessageCircle,
  Package,
  ShoppingBag,
  Store,
  Trophy,
  Wallet,
  Zap,
} from "lucide-react";

import { games } from "@/data/mockData";

type SidebarProps = {
  selectedGame: string;
  onSelectGame: (game: string) => void;
  onNavigate: (section: string) => void;
};

export default function Sidebar({
  selectedGame,
  onSelectGame,
  onNavigate,
}: SidebarProps) {
  function handleNavigation(
    event: React.MouseEvent<HTMLAnchorElement>,
    section: string,
  ) {
    event.preventDefault();
    onNavigate(section);
  }

  return (
    <aside className="sidebar">
      <nav className="side-nav">
        <a
          className="active"
          href="#inicio"
          onClick={(event) =>
            handleNavigation(event, "inicio")
          }
        >
          <Home size={18} />
          Inicio
        </a>

        <a
          href="#mercado"
          onClick={(event) =>
            handleNavigation(event, "mercado")
          }
        >
          <Store size={18} />
          Mercado
        </a>

        <a
          href="#vender"
          onClick={(event) =>
            handleNavigation(event, "vender")
          }
        >
          <ShoppingBag size={18} />
          Vender
        </a>

        <a
          href="#transacciones"
          onClick={(event) =>
            handleNavigation(event, "transacciones")
          }
        >
          <Package size={18} />
          Transacciones
        </a>

        <a
          href="#wallet"
          onClick={(event) =>
            handleNavigation(event, "wallet")
          }
        >
          <Wallet size={18} />
          Wallet
        </a>

        <a
          href="#favoritos"
          onClick={(event) =>
            handleNavigation(event, "favoritos")
          }
        >
          <Heart size={18} />
          Favoritos
        </a>

        <a
          href="#mensajes"
          onClick={(event) =>
            handleNavigation(event, "mensajes")
          }
        >
          <MessageCircle size={18} />
          Mensajes
          <span className="menu-badge">2</span>
        </a>

        <a
          href="#reputacion"
          onClick={(event) =>
            handleNavigation(event, "reputacion")
          }
        >
          <Trophy size={18} />
          Reputación
        </a>

        <a
          href="#soporte"
          onClick={(event) =>
            handleNavigation(event, "soporte")
          }
        >
          <CircleHelp size={18} />
          Soporte
        </a>
      </nav>

      <div className="sidebar-section">
        <p>Mercados principales</p>

        <button
          className={`game-link ${
            selectedGame === "Todos" ? "active" : ""
          }`}
          type="button"
          onClick={() => onSelectGame("Todos")}
        >
          <span>🎮</span>
          Todos los juegos
        </button>

        {games.map((game) => (
          <button
            className={`game-link ${
              selectedGame === game.name ? "active" : ""
            }`}
            key={game.id}
            type="button"
            onClick={() => onSelectGame(game.name)}
          >
            <span>{game.symbol}</span>
            {game.shortName}
          </button>
        ))}
      </div>

      <div className="quick-guide">
        <Zap size={25} />

        <h3>¿Eres nuevo?</h3>

        <p>
          Aprende cómo comprar, vender y proteger tus operaciones.
        </p>

        <button
          type="button"
          onClick={() => onNavigate("guia")}
        >
          Guía rápida
          <ChevronRight size={16} />
        </button>
      </div>
    </aside>
  );
}