"use client";

import PlatformHeader from "@/components/layout/PlatformHeader";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";

import {
  ArrowLeftRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  CircleX,
  Clock3,
  Gamepad2,
  HandCoins,
  MessageCircle,
  PackageCheck,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  Wallet,
  X,
} from "lucide-react";

type TransactionKind = "purchase" | "sale";

type TransactionStatus =
  | "pending_payment"
  | "awaiting_delivery"
  | "dispute"
  | "completed"
  | "cancelled";

type Transaction = {
  id: number;
  orderId: string;
  kind: TransactionKind;
  product: string;
  game: string;
  counterparty: string;
  amount: string;
  date: string;
  status: TransactionStatus;
  description: string;
};

type TypeFilter = "all" | TransactionKind;
type StatusFilter = "all" | TransactionStatus;

type StatusConfig = {
  label: string;
  className: string;
  icon: ComponentType<{
    size?: number;
    className?: string;
  }>;
};

const transactions: Transaction[] = [
  {
    id: 1,
    orderId: "D2J-1048",
    kind: "purchase",
    product: "Grief Phase Blade",
    game: "Diablo II: Resurrected",
    counterparty: "LadderGod",
    amount: "$18.50",
    date: "Hoy, 10:42",
    status: "awaiting_delivery",
    description:
      "El pago fue registrado y la operación está esperando que el vendedor coordine la entrega dentro del juego.",
  },
  {
    id: 2,
    orderId: "D2J-1047",
    kind: "sale",
    product: "Enigma Mage Plate",
    game: "Diablo II: Resurrected",
    counterparty: "RuneHunter",
    amount: "$24.90",
    date: "Hoy, 09:18",
    status: "pending_payment",
    description:
      "El comprador inició la orden, pero todavía no ha completado el pago de demostración.",
  },
  {
    id: 3,
    orderId: "D2J-1042",
    kind: "purchase",
    product: "Mirror of Kalandra",
    game: "Path of Exile 2",
    counterparty: "ExileVault",
    amount: "$42.00",
    date: "Ayer, 18:35",
    status: "completed",
    description:
      "La entrega fue confirmada y la operación aparece como completada.",
  },
  {
    id: 4,
    orderId: "D2J-1039",
    kind: "sale",
    product: "Spectral Tiger",
    game: "World of Warcraft",
    counterparty: "AzerothMarket",
    amount: "$125.00",
    date: "30 jul, 14:20",
    status: "dispute",
    description:
      "La operación se encuentra en revisión porque una de las partes reportó un problema con la entrega.",
  },
  {
    id: 5,
    orderId: "D2J-1035",
    kind: "purchase",
    product: "Divine Orb Pack",
    game: "Path of Exile 2",
    counterparty: "ChaosDealer",
    amount: "$15.00",
    date: "29 jul, 11:05",
    status: "cancelled",
    description:
      "La operación fue cancelada antes de realizar el pago.",
  },
  {
    id: 6,
    orderId: "D2J-1028",
    kind: "sale",
    product: "OSRS Gold Pack",
    game: "Old School RuneScape",
    counterparty: "GoldRunner",
    amount: "$32.00",
    date: "27 jul, 16:44",
    status: "completed",
    description:
      "El comprador confirmó la recepción y el saldo fue liberado de manera simulada.",
  },
];

const statusConfig: Record<
  TransactionStatus,
  StatusConfig
> = {
  pending_payment: {
    label: "Esperando pago",
    className: "pending",
    icon: Wallet,
  },
  awaiting_delivery: {
    label: "Esperando entrega",
    className: "delivery",
    icon: Clock3,
  },
  dispute: {
    label: "En disputa",
    className: "dispute",
    icon: CircleAlert,
  },
  completed: {
    label: "Completada",
    className: "completed",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelada",
    className: "cancelled",
    icon: CircleX,
  },
};

const safeTransactions = Array.isArray(transactions)
  ? transactions
  : [];

export default function TransactionsPageClient() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] =
    useState<TypeFilter>("all");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const [toast, setToast] = useState("");

  const filteredTransactions = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    return safeTransactions.filter((transaction) => {
      const searchableText = [
        transaction.orderId,
        transaction.product,
        transaction.game,
        transaction.counterparty,
        transaction.amount,
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery =
        normalizedQuery.length === 0 ||
        searchableText.includes(normalizedQuery);

      const matchesType =
        typeFilter === "all" ||
        transaction.kind === typeFilter;

      const matchesStatus =
        statusFilter === "all" ||
        transaction.status === statusFilter;

      return (
        matchesQuery &&
        matchesType &&
        matchesStatus
      );
    });
  }, [query, statusFilter, typeFilter]);

  const summary = useMemo(() => {
    return {
      total: safeTransactions.length,
      active: safeTransactions.filter(
        (transaction) =>
          transaction.status === "pending_payment" ||
          transaction.status === "awaiting_delivery",
      ).length,
      completed: safeTransactions.filter(
        (transaction) =>
          transaction.status === "completed",
      ).length,
      disputes: safeTransactions.filter(
        (transaction) =>
          transaction.status === "dispute",
      ).length,
    };
  }, []);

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

  function resetFilters() {
    setQuery("");
    setTypeFilter("all");
    setStatusFilter("all");
  }

  function showMessage(message: string) {
    setToast(message);
  }

  function handleTransactionAction(
    action: string,
  ) {
    const messages: Record<string, string> = {
      pay:
        "El sistema de pagos reales será integrado posteriormente.",
      delivery:
        "La confirmación de entrega será conectada al backend.",
      dispute:
        "El centro de disputas será construido en la sección de soporte.",
      message:
        "El chat entre comprador y vendedor se añadirá más adelante.",
      receipt:
        "El comprobante descargable se añadirá al conectar las transacciones reales.",
      profile:
        "El perfil completo del usuario será creado próximamente.",
    };

    showMessage(
      messages[action] ??
        "Esta función será añadida próximamente.",
    );
  }

  return (
    <main className="transactions-page">
      <PlatformHeader
  active="transacciones"
  onSupport={() =>
    showMessage(
      "La sección de Soporte será creada próximamente.",
    )
  }
  onProfile={() =>
    handleTransactionAction("profile")
  }
/>

      <div className="transactions-container">
        <section className="transactions-hero">
          <div className="transactions-hero-grid" />
          <div className="transactions-hero-glow" />

          <div>
            <span className="transactions-eyebrow">
              <ArrowLeftRight size={15} />
              Centro de operaciones
            </span>

            <h1>
              Controla tus compras y ventas desde un solo lugar.
            </h1>

            <p>
              Revisa pagos, entregas, operaciones
              completadas y casos que necesitan atención.
            </p>
          </div>

          <div className="transactions-hero-security">
            <ShieldCheck size={27} />

            <div>
              <strong>
                Protección de operaciones
              </strong>

              <span>
                Los estados mostrados forman parte de la
                demostración visual.
              </span>
            </div>
          </div>
        </section>

        <section className="transactions-summary">
          <article>
            <span className="transactions-summary-icon">
              <ReceiptText size={19} />
            </span>

            <div>
              <strong>{summary.total}</strong>
              <span>Total de operaciones</span>
            </div>
          </article>

          <article>
            <span className="transactions-summary-icon active">
              <Clock3 size={19} />
            </span>

            <div>
              <strong>{summary.active}</strong>
              <span>Operaciones activas</span>
            </div>
          </article>

          <article>
            <span className="transactions-summary-icon success">
              <PackageCheck size={19} />
            </span>

            <div>
              <strong>{summary.completed}</strong>
              <span>Completadas</span>
            </div>
          </article>

          <article>
            <span className="transactions-summary-icon warning">
              <CircleAlert size={19} />
            </span>

            <div>
              <strong>{summary.disputes}</strong>
              <span>En disputa</span>
            </div>
          </article>
        </section>

        <section className="transactions-toolbar">
          <div className="transactions-search">
            <Search size={17} />

            <input
              aria-label="Buscar transacciones"
              placeholder="Buscar por producto, usuario o número de orden..."
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />

            {query.length > 0 && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery("")}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="transactions-filters">
            <div className="transactions-select">
              <ShoppingBag size={15} />

              <select
                aria-label="Filtrar por tipo"
                value={typeFilter}
                onChange={(event) =>
                  setTypeFilter(
                    event.target.value as TypeFilter,
                  )
                }
              >
                <option value="all">
                  Compras y ventas
                </option>

                <option value="purchase">
                  Solo compras
                </option>

                <option value="sale">
                  Solo ventas
                </option>
              </select>

              <ChevronDown size={14} />
            </div>

            <div className="transactions-select">
              <CheckCircle2 size={15} />

              <select
                aria-label="Filtrar por estado"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target
                      .value as StatusFilter,
                  )
                }
              >
                <option value="all">
                  Todos los estados
                </option>

                <option value="pending_payment">
                  Esperando pago
                </option>

                <option value="awaiting_delivery">
                  Esperando entrega
                </option>

                <option value="dispute">
                  En disputa
                </option>

                <option value="completed">
                  Completadas
                </option>

                <option value="cancelled">
                  Canceladas
                </option>
              </select>

              <ChevronDown size={14} />
            </div>

            <button
              className="transactions-reset"
              type="button"
              onClick={resetFilters}
            >
              Restablecer
            </button>
          </div>
        </section>

        <section className="transactions-content">
          <div className="transactions-heading">
            <div>
              <span>Historial</span>

              <h2>
                {filteredTransactions.length}{" "}
                {filteredTransactions.length === 1
                  ? "transacción"
                  : "transacciones"}
              </h2>
            </div>

            <span className="transactions-demo-label">
              Datos de demostración
            </span>
          </div>

          {filteredTransactions.length > 0 ? (
            <div className="transactions-list">
              {filteredTransactions.map(
                (transaction) => {
                  const currentStatus =
                    statusConfig[
                      transaction.status
                    ];

                  const StatusIcon =
                    currentStatus.icon;

                  return (
                    <article
                      className="transaction-card"
                      key={transaction.id}
                    >
                      <div
                        className={`transaction-kind ${
                          transaction.kind
                        }`}
                      >
                        {transaction.kind ===
                        "purchase" ? (
                          <ShoppingBag size={20} />
                        ) : (
                          <Store size={20} />
                        )}
                      </div>

                      <div className="transaction-main">
                        <div className="transaction-title-row">
                          <div>
                            <span>
                              {transaction.orderId}
                            </span>

                            <h3>
                              {transaction.product}
                            </h3>
                          </div>

                          <span
                            className={`transaction-status ${currentStatus.className}`}
                          >
                            <StatusIcon size={13} />
                            {currentStatus.label}
                          </span>
                        </div>

                        <div className="transaction-meta">
                          <span>
                            <Gamepad2 size={13} />
                            {transaction.game}
                          </span>

                          <span>
                            <UserRound size={13} />
                            {transaction.counterparty}
                          </span>

                          <span>
                            <Clock3 size={13} />
                            {transaction.date}
                          </span>
                        </div>
                      </div>

                      <div className="transaction-value">
                        <span>
                          {transaction.kind === "purchase"
                            ? "Compra"
                            : "Venta"}
                        </span>

                        <strong>
                          {transaction.amount}
                        </strong>
                      </div>

                      <button
                        className="transaction-detail-button"
                        type="button"
                        onClick={() =>
                          setSelectedTransaction(
                            transaction,
                          )
                        }
                      >
                        Ver detalle
                      </button>
                    </article>
                  );
                },
              )}
            </div>
          ) : (
            <div className="transactions-empty">
              <ReceiptText size={37} />

              <h3>
                No encontramos transacciones
              </h3>

              <p>
                Cambia los filtros o realiza otra
                búsqueda.
              </p>

              <button
                type="button"
                onClick={resetFilters}
              >
                Mostrar todo el historial
              </button>
            </div>
          )}
        </section>

        <section className="transactions-help-banner">
          <div>
            <ShieldCheck size={24} />

            <div>
              <strong>
                ¿Tienes un problema con una operación?
              </strong>

              <span>
                El centro de soporte y disputas será
                conectado en una siguiente etapa.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              handleTransactionAction("dispute")
            }
          >
            Ir a soporte
          </button>
        </section>
      </div>

      {selectedTransaction && (() => {
        const currentStatus =
          statusConfig[
            selectedTransaction.status
          ];

        const StatusIcon = currentStatus.icon;

        return (
          <div
            className="transaction-modal-backdrop"
            role="presentation"
            onMouseDown={() =>
              setSelectedTransaction(null)
            }
          >
            <section
              className="transaction-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="transaction-modal-title"
              onMouseDown={(event) =>
                event.stopPropagation()
              }
            >
              <button
                className="transaction-modal-close"
                type="button"
                aria-label="Cerrar detalle"
                onClick={() =>
                  setSelectedTransaction(null)
                }
              >
                <X size={19} />
              </button>

              <div className="transaction-modal-heading">
                <div
                  className={`transaction-kind ${
                    selectedTransaction.kind
                  } large`}
                >
                  {selectedTransaction.kind ===
                  "purchase" ? (
                    <ShoppingBag size={23} />
                  ) : (
                    <Store size={23} />
                  )}
                </div>

                <div>
                  <span>
                    {selectedTransaction.orderId}
                  </span>

                  <h2 id="transaction-modal-title">
                    {selectedTransaction.product}
                  </h2>
                </div>
              </div>

              <span
                className={`transaction-status ${currentStatus.className} modal-status`}
              >
                <StatusIcon size={14} />
                {currentStatus.label}
              </span>

              <p className="transaction-modal-description">
                {selectedTransaction.description}
              </p>

              <div className="transaction-modal-grid">
                <article>
                  <Gamepad2 size={17} />

                  <div>
                    <span>Juego</span>
                    <strong>
                      {selectedTransaction.game}
                    </strong>
                  </div>
                </article>

                <article>
                  <UserRound size={17} />

                  <div>
                    <span>
                      {selectedTransaction.kind ===
                      "purchase"
                        ? "Vendedor"
                        : "Comprador"}
                    </span>

                    <strong>
                      {
                        selectedTransaction.counterparty
                      }
                    </strong>
                  </div>
                </article>

                <article>
                  <Clock3 size={17} />

                  <div>
                    <span>Fecha</span>
                    <strong>
                      {selectedTransaction.date}
                    </strong>
                  </div>
                </article>

                <article>
                  <HandCoins size={17} />

                  <div>
                    <span>Importe</span>
                    <strong>
                      {selectedTransaction.amount}
                    </strong>
                  </div>
                </article>
              </div>

              <div className="transaction-protection-box">
                <ShieldCheck size={22} />

                <div>
                  <strong>
                    Operación protegida
                  </strong>

                  <span>
                    La lógica real de escrow se
                    conectará después de definir pagos y
                    requisitos legales.
                  </span>
                </div>
              </div>

              <div className="transaction-modal-actions">
                <button
                  type="button"
                  onClick={() =>
                    handleTransactionAction(
                      "message",
                    )
                  }
                >
                  <MessageCircle size={16} />
                  Enviar mensaje
                </button>

                {selectedTransaction.status ===
                  "pending_payment" && (
                  <button
                    className="primary"
                    type="button"
                    onClick={() =>
                      handleTransactionAction("pay")
                    }
                  >
                    <Wallet size={16} />
                    Completar pago
                  </button>
                )}

                {selectedTransaction.status ===
                  "awaiting_delivery" && (
                  <button
                    className="primary"
                    type="button"
                    onClick={() =>
                      handleTransactionAction(
                        "delivery",
                      )
                    }
                  >
                    <PackageCheck size={16} />
                    Confirmar entrega
                  </button>
                )}

                {selectedTransaction.status ===
                  "completed" && (
                  <button
                    className="primary"
                    type="button"
                    onClick={() =>
                      handleTransactionAction(
                        "receipt",
                      )
                    }
                  >
                    <ReceiptText size={16} />
                    Ver comprobante
                  </button>
                )}

                {selectedTransaction.status ===
                  "dispute" && (
                  <button
                    className="danger"
                    type="button"
                    onClick={() =>
                      handleTransactionAction(
                        "dispute",
                      )
                    }
                  >
                    <CircleAlert size={16} />
                    Ver disputa
                  </button>
                )}
              </div>
            </section>
          </div>
        );
      })()}

      {toast && (
        <div className="marketplace-toast">
          <span>✓</span>
          <p>{toast}</p>
        </div>
      )}
    </main>
  );
}