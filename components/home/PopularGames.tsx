import {
  ArrowUpRight,
  UsersRound,
} from "lucide-react";

import SectionHeader from "@/components/ui/SectionHeader";

import type {
  MarketplaceGame,
} from "@/data/mockData";

type PopularGamesProps = {
  games: MarketplaceGame[];
  selectedGame: string;
  onSelectGame: (game: string) => void;
};

export default function PopularGames({
  games,
  selectedGame,
  onSelectGame,
}: PopularGamesProps) {
  return (
    <section className="section-block" id="juegos">
      <SectionHeader
        icon="🎮"
        title="Juegos populares"
        actionLabel="Mostrar todos"
        onAction={() => onSelectGame("Todos")}
      />

      <div className="games-grid">
        {games.map((game) => (
          <article
            className={`game-card premium-game-card ${
              game.theme
            } ${
              selectedGame === game.name
                ? "selected-game-card"
                : ""
            }`}
            key={game.id}
            onClick={() => onSelectGame(game.name)}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                onSelectGame(game.name);
              }
            }}
          >
            <div className="game-background-symbol">
              {game.initials}
            </div>

            <div className="game-card-overlay" />

            <button
              className="game-open-button"
              type="button"
              aria-label={`Abrir mercado de ${game.name}`}
              onClick={(event) => {
                event.stopPropagation();
                onSelectGame(game.name);
              }}
            >
              <ArrowUpRight size={16} />
            </button>

            <div className="game-card-content">
              <span className="game-category">
                {game.category}
              </span>

              <h3>{game.name}</h3>

              <span className="player-count">
                <UsersRound size={14} />
                {game.players} comerciantes
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}