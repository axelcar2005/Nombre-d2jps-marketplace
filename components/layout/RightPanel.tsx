import { Star } from "lucide-react";

import Button from "@/components/ui/Button";

import {
  activities,
  sellers,
} from "@/data/mockData";

type RightPanelProps = {
  onDemoAction: (action: string) => void;
};

export default function RightPanel({
  onDemoAction,
}: RightPanelProps) {
  return (
    <aside className="rightbar">
      <section className="panel wallet-panel">
        <div className="panel-title">
          <h2>Mi Wallet</h2>
          <button
            type="button"
            onClick={() => onDemoAction("wallet")}
          >
            Modo demo
          </button>
        </div>

        <p>Saldo de demostración</p>

        <div className="wallet-balance">
          <strong>$1,250.45</strong>
          <span>DEMO</span>
        </div>

        <div className="wallet-actions">
          <Button
            onClick={() => onDemoAction("depositar")}
          >
            Depositar
          </Button>

          <Button
            variant="secondary"
            onClick={() => onDemoAction("retirar")}
          >
            Retirar
          </Button>
        </div>

        <button
          className="history-button"
          type="button"
          onClick={() => onDemoAction("movimientos")}
        >
          Ver movimientos simulados
        </button>
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>Actividad reciente</h2>
          <button
            type="button"
            onClick={() => onDemoAction("actividad")}
          >
            Ejemplo
          </button>
        </div>

        <div className="activity-list">
          {activities.map((activity) => (
            <article key={activity.id}>
              <div
                className={`activity-icon ${activity.tone}`}
              >
                {activity.symbol}
              </div>

              <div>
                <strong>{activity.title}</strong>
                <span>{activity.product}</span>
              </div>

              <p
                className={
                  activity.tone === "positive"
                    ? "positive-text"
                    : "negative-text"
                }
              >
                {activity.amount}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>Vendedores destacados</h2>

          <button
            type="button"
            onClick={() => onDemoAction("ranking")}
          >
            Ranking
          </button>
        </div>

        <div className="seller-list">
          {sellers.map((seller, index) => (
            <article key={seller.id}>
              <span className="seller-position">
                {index + 1}
              </span>

              <div className="small-avatar">
                {seller.name.slice(0, 2).toUpperCase()}
              </div>

              <div className="seller-data">
                <strong>{seller.name}</strong>
                <span>{seller.sales}</span>
              </div>

              <div className="rating">
                <Star size={14} />
                {seller.rating}
              </div>
            </article>
          ))}
        </div>
      </section>
    </aside>
  );
}