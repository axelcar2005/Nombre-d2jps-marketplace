"use client";

import PlatformHeader from "@/components/layout/PlatformHeader";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type FormEvent,
} from "react";

import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeDollarSign,
  Banknote,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  CircleDollarSign,
  Clock3,
  Coins,
  CreditCard,
  Gamepad2,
  HandCoins,
  History,
  Landmark,
  LockKeyhole,
  ReceiptText,
  Search,
  ShieldCheck,
  Sparkles,
  WalletCards,
  X,
} from "lucide-react";

type MovementType =
  | "deposit"
  | "withdrawal"
  | "purchase"
  | "sale"
  | "hold"
  | "release";

type MovementStatus =
  | "completed"
  | "pending"
  | "held";

type Movement = {
  id: number;
  reference: string;
  type: MovementType;
  title: string;
  description: string;
  amount: number;
  date: string;
  status: MovementStatus;
  method: string;
};

type MovementFilter =
  | "all"
  | MovementType;

type WalletAction =
  | "deposit"
  | "withdrawal";

type MovementConfig = {
  label: string;
  className: string;
  icon: ComponentType<{
    size?: number;
    className?: string;
  }>;
};

const movementConfig: Record<
  MovementType,
  MovementConfig
> = {
  deposit: {
    label: "Depósito",
    className: "deposit",
    icon: ArrowDownLeft,
  },

  withdrawal: {
    label: "Retiro",
    className: "withdrawal",
    icon: ArrowUpRight,
  },

  purchase: {
    label: "Compra",
    className: "purchase",
    icon: CreditCard,
  },

  sale: {
    label: "Venta",
    className: "sale",
    icon: BadgeDollarSign,
  },

  hold: {
    label: "Retención",
    className: "hold",
    icon: LockKeyhole,
  },

  release: {
    label: "Liberación",
    className: "release",
    icon: HandCoins,
  },
};

const statusLabels: Record<
  MovementStatus,
  string
> = {
  completed: "Completado",
  pending: "Pendiente",
  held: "Retenido",
};

const initialMovements: Movement[] = [
  {
    id: 1,
    reference: "WLT-2084",
    type: "sale",
    title: "Venta completada",
    description:
      "Pago recibido por la venta de Enigma Mage Plate.",
    amount: 24.9,
    date: "Hoy, 09:18",
    status: "completed",
    method: "Saldo D2JPS",
  },
  {
    id: 2,
    reference: "WLT-2083",
    type: "hold",
    title: "Fondos retenidos",
    description:
      "Saldo protegido mientras se completa la entrega de Spectral Tiger.",
    amount: -125,
    date: "Hoy, 08:54",
    status: "held",
    method: "Protección escrow",
  },
  {
    id: 3,
    reference: "WLT-2079",
    type: "purchase",
    title: "Compra completada",
    description:
      "Pago enviado por la compra de Grief Phase Blade.",
    amount: -18.5,
    date: "Ayer, 18:40",
    status: "completed",
    method: "Saldo D2JPS",
  },
  {
    id: 4,
    reference: "WLT-2074",
    type: "deposit",
    title: "Depósito realizado",
    description:
      "Ingreso de saldo mediante un método de pago de demostración.",
    amount: 500,
    date: "30 jul, 12:15",
    status: "completed",
    method: "Transferencia demo",
  },
  {
    id: 5,
    reference: "WLT-2068",
    type: "withdrawal",
    title: "Retiro solicitado",
    description:
      "Solicitud de retiro enviada y pendiente de procesamiento.",
    amount: -120,
    date: "29 jul, 16:32",
    status: "pending",
    method: "Cuenta bancaria demo",
  },
  {
    id: 6,
    reference: "WLT-2061",
    type: "release",
    title: "Fondos liberados",
    description:
      "Saldo liberado después de confirmar una operación.",
    amount: 42,
    date: "27 jul, 11:48",
    status: "completed",
    method: "Protección escrow",
  },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function formatMovementAmount(value: number) {
  const absoluteValue = formatCurrency(
    Math.abs(value),
  );

  if (value > 0) {
    return `+${absoluteValue}`;
  }

  if (value < 0) {
    return `-${absoluteValue}`;
  }

  return absoluteValue;
}

export default function WalletPageClient() {
  const [availableBalance, setAvailableBalance] =
    useState(1250.45);

  const [heldBalance] = useState(167);

  const [movements, setMovements] =
    useState<Movement[]>(initialMovements);

  const [query, setQuery] = useState("");

  const [movementFilter, setMovementFilter] =
    useState<MovementFilter>("all");

  const [selectedMovement, setSelectedMovement] =
    useState<Movement | null>(null);

  const [walletAction, setWalletAction] =
    useState<WalletAction | null>(null);

  const [actionAmount, setActionAmount] =
    useState("");

  const [toast, setToast] = useState("");

  const totalBalance =
    availableBalance + heldBalance;

  const pendingWithdrawals = useMemo(() => {
    return movements
      .filter(
        (movement) =>
          movement.type === "withdrawal" &&
          movement.status === "pending",
      )
      .reduce(
        (total, movement) =>
          total + Math.abs(movement.amount),
        0,
      );
  }, [movements]);

  const filteredMovements = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    return movements.filter((movement) => {
      const searchableText = [
        movement.reference,
        movement.title,
        movement.description,
        movement.method,
        movementConfig[movement.type].label,
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery =
        normalizedQuery.length === 0 ||
        searchableText.includes(
          normalizedQuery,
        );

      const matchesType =
        movementFilter === "all" ||
        movement.type === movementFilter;

      return matchesQuery && matchesType;
    });
  }, [movementFilter, movements, query]);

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

  function showMessage(message: string) {
    setToast(message);
  }

  function openWalletAction(
    action: WalletAction,
  ) {
    setActionAmount("");
    setWalletAction(action);
  }

  function closeWalletAction() {
    setActionAmount("");
    setWalletAction(null);
  }

  function resetFilters() {
    setQuery("");
    setMovementFilter("all");
  }

  function createMovement(
    type: MovementType,
    amount: number,
  ): Movement {
    const isDeposit = type === "deposit";

    return {
      id: Date.now(),
      reference: `WLT-${Math.floor(
        3000 + Math.random() * 6000,
      )}`,
      type,
      title: isDeposit
        ? "Depósito realizado"
        : "Retiro solicitado",
      description: isDeposit
        ? "Saldo añadido mediante una operación de demostración."
        : "Solicitud de retiro creada y pendiente de procesamiento.",
      amount: isDeposit
        ? amount
        : -amount,
      date: "Ahora",
      status: isDeposit
        ? "completed"
        : "pending",
      method: isDeposit
        ? "Método de pago demo"
        : "Cuenta bancaria demo",
    };
  }

  function handleWalletAction(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!walletAction) {
      return;
    }

    const numericAmount =
      Number(actionAmount);

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      showMessage(
        "Introduce un monto mayor que cero.",
      );
      return;
    }

    if (
      walletAction === "withdrawal" &&
      numericAmount > availableBalance
    ) {
      showMessage(
        "El monto supera tu saldo disponible.",
      );
      return;
    }

    const newMovement = createMovement(
      walletAction,
      numericAmount,
    );

    setMovements((currentMovements) => [
      newMovement,
      ...currentMovements,
    ]);

    if (walletAction === "deposit") {
      setAvailableBalance(
        (currentBalance) =>
          currentBalance + numericAmount,
      );

      showMessage(
        "Depósito de demostración realizado correctamente.",
      );
    } else {
      setAvailableBalance(
        (currentBalance) =>
          currentBalance - numericAmount,
      );

      showMessage(
        "Solicitud de retiro creada correctamente.",
      );
    }

    closeWalletAction();
  }

  return (
    <main className="wallet-page">
      <PlatformHeader
  active="wallet"
  onProfile={() =>
    showMessage(
      "El perfil completo será creado próximamente.",
    )
  }
/>

      <div className="wallet-container">
        <section className="wallet-hero">
          <div className="wallet-hero-grid" />
          <div className="wallet-hero-glow" />

          <div className="wallet-hero-content">
            <span className="wallet-eyebrow">
              <Sparkles size={15} />
              Billetera digital
            </span>

            <h1>
              Controla tu saldo y tus movimientos.
            </h1>

            <p>
              Gestiona fondos disponibles,
              operaciones protegidas, depósitos y
              solicitudes de retiro desde un solo
              lugar.
            </p>

            <div className="wallet-hero-actions">
              <button
                className="wallet-primary-action"
                type="button"
                onClick={() =>
                  openWalletAction("deposit")
                }
              >
                <ArrowDownLeft size={17} />
                Depositar
              </button>

              <button
                className="wallet-secondary-action"
                type="button"
                onClick={() =>
                  openWalletAction("withdrawal")
                }
              >
                <ArrowUpRight size={17} />
                Retirar
              </button>
            </div>
          </div>

          <div className="wallet-balance-card">
            <div className="wallet-balance-heading">
              <span>Saldo disponible</span>

              <WalletCards size={22} />
            </div>

            <strong>
              {formatCurrency(availableBalance)}
            </strong>

            <span className="wallet-demo-currency">
              USD · Modo demostración
            </span>

            <div className="wallet-balance-divider" />

            <div className="wallet-balance-meta">
              <article>
                <span>Total administrado</span>
                <strong>
                  {formatCurrency(totalBalance)}
                </strong>
              </article>

              <article>
                <span>Fondos retenidos</span>
                <strong>
                  {formatCurrency(heldBalance)}
                </strong>
              </article>
            </div>
          </div>
        </section>

        <section className="wallet-summary">
          <article>
            <span className="wallet-summary-icon available">
              <CircleDollarSign size={20} />
            </span>

            <div>
              <span>Saldo disponible</span>
              <strong>
                {formatCurrency(availableBalance)}
              </strong>
              <small>
                Puede utilizarse o retirarse
              </small>
            </div>
          </article>

          <article>
            <span className="wallet-summary-icon held">
              <LockKeyhole size={20} />
            </span>

            <div>
              <span>Fondos retenidos</span>
              <strong>
                {formatCurrency(heldBalance)}
              </strong>
              <small>
                Protegidos en operaciones activas
              </small>
            </div>
          </article>

          <article>
            <span className="wallet-summary-icon pending">
              <Clock3 size={20} />
            </span>

            <div>
              <span>Retiros pendientes</span>
              <strong>
                {formatCurrency(
                  pendingWithdrawals,
                )}
              </strong>
              <small>
                Solicitudes en procesamiento
              </small>
            </div>
          </article>

          <article>
            <span className="wallet-summary-icon total">
              <Coins size={20} />
            </span>

            <div>
              <span>Total administrado</span>
              <strong>
                {formatCurrency(totalBalance)}
              </strong>
              <small>
                Disponible más saldo protegido
              </small>
            </div>
          </article>
        </section>

        <section className="wallet-layout">
          <section className="wallet-movements-panel">
            <div className="wallet-panel-heading">
              <div>
                <span>Actividad financiera</span>
                <h2>Movimientos recientes</h2>
              </div>

              <span className="wallet-demo-label">
                Datos de demostración
              </span>
            </div>

            <div className="wallet-toolbar">
              <div className="wallet-search">
                <Search size={17} />

                <input
                  aria-label="Buscar movimientos"
                  placeholder="Buscar movimiento, referencia o método..."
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

              <div className="wallet-filter-select">
                <History size={15} />

                <select
                  aria-label="Filtrar movimientos"
                  value={movementFilter}
                  onChange={(event) =>
                    setMovementFilter(
                      event.target
                        .value as MovementFilter,
                    )
                  }
                >
                  <option value="all">
                    Todos los movimientos
                  </option>

                  <option value="deposit">
                    Depósitos
                  </option>

                  <option value="withdrawal">
                    Retiros
                  </option>

                  <option value="purchase">
                    Compras
                  </option>

                  <option value="sale">
                    Ventas
                  </option>

                  <option value="hold">
                    Retenciones
                  </option>

                  <option value="release">
                    Liberaciones
                  </option>
                </select>

                <ChevronDown size={14} />
              </div>

              <button
                className="wallet-reset-filter"
                type="button"
                onClick={resetFilters}
              >
                Restablecer
              </button>
            </div>

            <div className="wallet-result-count">
              <span>
                {filteredMovements.length}{" "}
                {filteredMovements.length === 1
                  ? "movimiento"
                  : "movimientos"}
              </span>
            </div>

            {filteredMovements.length > 0 ? (
              <div className="wallet-movement-list">
                {filteredMovements.map(
                  (movement) => {
                    const config =
                      movementConfig[
                        movement.type
                      ];

                    const MovementIcon =
                      config.icon;

                    return (
                      <article
                        className="wallet-movement-card"
                        key={movement.id}
                      >
                        <span
                          className={`wallet-movement-icon ${config.className}`}
                        >
                          <MovementIcon size={19} />
                        </span>

                        <div className="wallet-movement-main">
                          <div>
                            <span>
                              {movement.reference}
                            </span>

                            <h3>
                              {movement.title}
                            </h3>
                          </div>

                          <p>
                            {movement.description}
                          </p>

                          <div className="wallet-movement-meta">
                            <span>
                              {config.label}
                            </span>

                            <span>•</span>

                            <span>
                              {movement.date}
                            </span>

                            <span>•</span>

                            <span>
                              {movement.method}
                            </span>
                          </div>
                        </div>

                        <div className="wallet-movement-value">
                          <span
                            className={
                              movement.amount >= 0
                                ? "positive"
                                : "negative"
                            }
                          >
                            {formatMovementAmount(
                              movement.amount,
                            )}
                          </span>

                          <small
                            className={`wallet-movement-status ${movement.status}`}
                          >
                            {
                              statusLabels[
                                movement.status
                              ]
                            }
                          </small>
                        </div>

                        <button
                          className="wallet-movement-detail"
                          type="button"
                          onClick={() =>
                            setSelectedMovement(
                              movement,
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
              <div className="wallet-empty-state">
                <ReceiptText size={38} />

                <h3>
                  No encontramos movimientos
                </h3>

                <p>
                  Cambia el filtro o realiza una
                  búsqueda diferente.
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

          <aside className="wallet-side-column">
            <section className="wallet-actions-panel">
              <div className="wallet-side-heading">
                <Landmark size={19} />

                <div>
                  <h2>Administrar saldo</h2>
                  <span>
                    Operaciones simuladas
                  </span>
                </div>
              </div>

              <button
                className="wallet-side-action deposit"
                type="button"
                onClick={() =>
                  openWalletAction("deposit")
                }
              >
                <span>
                  <ArrowDownLeft size={19} />
                </span>

                <div>
                  <strong>
                    Depositar fondos
                  </strong>

                  <small>
                    Añade saldo a tu Wallet
                  </small>
                </div>
              </button>

              <button
                className="wallet-side-action withdrawal"
                type="button"
                onClick={() =>
                  openWalletAction("withdrawal")
                }
              >
                <span>
                  <ArrowUpRight size={19} />
                </span>

                <div>
                  <strong>
                    Solicitar retiro
                  </strong>

                  <small>
                    Retira tu saldo disponible
                  </small>
                </div>
              </button>
            </section>

            <section className="wallet-protection-panel">
              <ShieldCheck size={25} />

              <div>
                <strong>
                  Fondos protegidos
                </strong>

                <p>
                  El dinero retenido no se libera
                  hasta completar correctamente una
                  operación.
                </p>
              </div>

              <div className="wallet-protection-stats">
                <article>
                  <span>Operaciones activas</span>
                  <strong>2</strong>
                </article>

                <article>
                  <span>Saldo protegido</span>
                  <strong>
                    {formatCurrency(heldBalance)}
                  </strong>
                </article>
              </div>
            </section>

            <section className="wallet-methods-panel">
              <div className="wallet-side-heading">
                <Banknote size={19} />

                <div>
                  <h2>Métodos de pago</h2>
                  <span>
                    Integración futura
                  </span>
                </div>
              </div>

              <article>
                <span>
                  <Landmark size={17} />
                </span>

                <div>
                  <strong>
                    Cuenta bancaria
                  </strong>

                  <small>
                    No configurada
                  </small>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    showMessage(
                      "Los métodos bancarios se configurarán al conectar pagos reales.",
                    )
                  }
                >
                  Añadir
                </button>
              </article>

              <article>
                <span>
                  <CreditCard size={17} />
                </span>

                <div>
                  <strong>
                    Tarjeta de pago
                  </strong>

                  <small>
                    No configurada
                  </small>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    showMessage(
                      "Las tarjetas se habilitarán después de definir el proveedor de pagos.",
                    )
                  }
                >
                  Añadir
                </button>
              </article>
            </section>
          </aside>
        </section>

        <section className="wallet-warning-banner">
          <CircleAlert size={23} />

          <div>
            <strong>
              Esta Wallet todavía es una
              demostración
            </strong>

            <span>
              Los saldos, depósitos, retiros y
              movimientos no representan dinero real.
              La integración financiera se realizará
              después de definir los requisitos
              legales y el proveedor de pagos.
            </span>
          </div>
        </section>
      </div>

      {walletAction && (
        <div
          className="wallet-modal-backdrop"
          role="presentation"
          onMouseDown={closeWalletAction}
        >
          <section
            className="wallet-action-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wallet-action-title"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <button
              className="wallet-modal-close"
              type="button"
              aria-label="Cerrar"
              onClick={closeWalletAction}
            >
              <X size={19} />
            </button>

            <div
              className={`wallet-action-modal-icon ${walletAction}`}
            >
              {walletAction === "deposit" ? (
                <ArrowDownLeft size={25} />
              ) : (
                <ArrowUpRight size={25} />
              )}
            </div>

            <span className="wallet-action-label">
              Operación de demostración
            </span>

            <h2 id="wallet-action-title">
              {walletAction === "deposit"
                ? "Depositar fondos"
                : "Solicitar retiro"}
            </h2>

            <p>
              {walletAction === "deposit"
                ? "Añade saldo simulado a tu Wallet para probar la interfaz."
                : "Crea una solicitud simulada utilizando tu saldo disponible."}
            </p>

            <form
              className="wallet-action-form"
              onSubmit={handleWalletAction}
            >
              <label htmlFor="wallet-amount">
                Monto en USD
              </label>

              <div className="wallet-amount-input">
                <span>$</span>

                <input
                  id="wallet-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  autoFocus
                  placeholder="0.00"
                  value={actionAmount}
                  onChange={(event) =>
                    setActionAmount(
                      event.target.value,
                    )
                  }
                />

                <small>USD</small>
              </div>

              {walletAction ===
                "withdrawal" && (
                <div className="wallet-available-note">
                  <span>
                    Saldo disponible
                  </span>

                  <strong>
                    {formatCurrency(
                      availableBalance,
                    )}
                  </strong>
                </div>
              )}

              <div className="wallet-action-method">
                <Landmark size={18} />

                <div>
                  <span>
                    {walletAction ===
                    "deposit"
                      ? "Método de depósito"
                      : "Método de retiro"}
                  </span>

                  <strong>
                    {walletAction ===
                    "deposit"
                      ? "Transferencia demo"
                      : "Cuenta bancaria demo"}
                  </strong>
                </div>
              </div>

              <div className="wallet-action-notice">
                <ShieldCheck size={19} />

                <span>
                  Esta acción solamente modifica
                  datos locales de demostración.
                </span>
              </div>

              <div className="wallet-action-buttons">
                <button
                  type="button"
                  onClick={closeWalletAction}
                >
                  Cancelar
                </button>

                <button
                  className="primary"
                  type="submit"
                >
                  {walletAction === "deposit"
                    ? "Confirmar depósito"
                    : "Solicitar retiro"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedMovement && (() => {
        const config =
          movementConfig[
            selectedMovement.type
          ];

        const MovementIcon = config.icon;

        return (
          <div
            className="wallet-modal-backdrop"
            role="presentation"
            onMouseDown={() =>
              setSelectedMovement(null)
            }
          >
            <section
              className="wallet-detail-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="wallet-detail-title"
              onMouseDown={(event) =>
                event.stopPropagation()
              }
            >
              <button
                className="wallet-modal-close"
                type="button"
                aria-label="Cerrar detalle"
                onClick={() =>
                  setSelectedMovement(null)
                }
              >
                <X size={19} />
              </button>

              <div className="wallet-detail-heading">
                <span
                  className={`wallet-movement-icon ${config.className} large`}
                >
                  <MovementIcon size={23} />
                </span>

                <div>
                  <span>
                    {selectedMovement.reference}
                  </span>

                  <h2 id="wallet-detail-title">
                    {selectedMovement.title}
                  </h2>
                </div>
              </div>

              <p className="wallet-detail-description">
                {selectedMovement.description}
              </p>

              <div className="wallet-detail-amount">
                <span>Importe</span>

                <strong
                  className={
                    selectedMovement.amount >= 0
                      ? "positive"
                      : "negative"
                  }
                >
                  {formatMovementAmount(
                    selectedMovement.amount,
                  )}
                </strong>
              </div>

              <div className="wallet-detail-grid">
                <article>
                  <ReceiptText size={17} />

                  <div>
                    <span>Tipo</span>
                    <strong>
                      {config.label}
                    </strong>
                  </div>
                </article>

                <article>
                  <Clock3 size={17} />

                  <div>
                    <span>Fecha</span>
                    <strong>
                      {selectedMovement.date}
                    </strong>
                  </div>
                </article>

                <article>
                  <CheckCircle2 size={17} />

                  <div>
                    <span>Estado</span>
                    <strong>
                      {
                        statusLabels[
                          selectedMovement
                            .status
                        ]
                      }
                    </strong>
                  </div>
                </article>

                <article>
                  <Landmark size={17} />

                  <div>
                    <span>Método</span>
                    <strong>
                      {selectedMovement.method}
                    </strong>
                  </div>
                </article>
              </div>

              <div className="wallet-detail-protection">
                <ShieldCheck size={21} />

                <div>
                  <strong>
                    Registro protegido
                  </strong>

                  <span>
                    El historial real se conectará a
                    la base de datos durante la etapa
                    de backend.
                  </span>
                </div>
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