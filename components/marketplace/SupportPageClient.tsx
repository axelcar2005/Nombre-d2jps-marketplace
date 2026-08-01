"use client";

import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Headphones,
  LifeBuoy,
  MessageCircle,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingCart,
  Store,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";

import PlatformHeader from "@/components/layout/PlatformHeader";

type SupportCategory =
  | "compras"
  | "ventas"
  | "wallet"
  | "seguridad"
  | "cuenta";

type CategoryFilter =
  | "todas"
  | SupportCategory;

type TicketStatus =
  | "abierto"
  | "revision"
  | "resuelto";

type FAQ = {
  id: number;
  category: SupportCategory;
  question: string;
  answer: string;
};

type SupportTicket = {
  id: string;
  title: string;
  category: SupportCategory;
  status: TicketStatus;
  updatedAt: string;
  reference?: string;
};

const categoryLabels: Record<
  SupportCategory,
  string
> = {
  compras: "Compras",
  ventas: "Ventas",
  wallet: "Wallet y pagos",
  seguridad: "Seguridad",
  cuenta: "Cuenta y perfil",
};

const statusLabels: Record<
  TicketStatus,
  string
> = {
  abierto: "Abierto",
  revision: "En revisión",
  resuelto: "Resuelto",
};

const faqItems: FAQ[] = [
  {
    id: 1,
    category: "compras",
    question:
      "¿Cómo funciona una compra protegida?",
    answer:
      "Cuando realizas una compra, el pago queda protegido temporalmente. El vendedor no recibe el dinero hasta que confirmes que el producto fue entregado correctamente.",
  },
  {
    id: 2,
    category: "compras",
    question:
      "¿Qué hago si el vendedor no responde?",
    answer:
      "Primero intenta contactar al vendedor desde Mensajes. Si no responde dentro del plazo indicado, podrás abrir una disputa desde la transacción correspondiente.",
  },
  {
    id: 3,
    category: "ventas",
    question:
      "¿Cuándo recibo el dinero de una venta?",
    answer:
      "El saldo se libera después de que el comprador confirma la entrega. Si existe una revisión o disputa, el dinero permanecerá retenido hasta que el caso sea resuelto.",
  },
  {
    id: 4,
    category: "ventas",
    question:
      "¿Puedo modificar una publicación?",
    answer:
      "Sí. Cuando conectemos publicaciones reales, podrás modificar precio, cantidad, descripción y disponibilidad desde tu panel de vendedor.",
  },
  {
    id: 5,
    category: "wallet",
    question:
      "¿Cómo deposito fondos en mi Wallet?",
    answer:
      "La Wallet actual funciona como demostración. Más adelante podrás seleccionar un método de pago, ingresar el monto y revisar las comisiones antes de confirmar.",
  },
  {
    id: 6,
    category: "wallet",
    question:
      "¿Por qué aparecen fondos retenidos?",
    answer:
      "Los fondos retenidos están vinculados a operaciones activas. Permanecen protegidos hasta que la compra, venta o disputa haya sido completada.",
  },
  {
    id: 7,
    category: "seguridad",
    question:
      "¿Qué sucede si recibo un objeto incorrecto?",
    answer:
      "No confirmes la entrega. Guarda capturas o pruebas, contacta al vendedor y abre una disputa desde Transacciones para que el equipo de soporte revise el caso.",
  },
  {
    id: 8,
    category: "seguridad",
    question:
      "¿Debo realizar pagos fuera de D2JPS?",
    answer:
      "No. Los pagos externos no tendrán protección ni historial dentro de la plataforma. Mantén el pago y la comunicación dentro de D2JPS.",
  },
  {
    id: 9,
    category: "cuenta",
    question:
      "¿Cómo se obtiene la verificación?",
    answer:
      "La verificación requerirá confirmar correo, identidad y métodos de seguridad. Los requisitos exactos se definirán durante la conexión real del sistema.",
  },
  {
    id: 10,
    category: "cuenta",
    question:
      "¿Cómo funciona la reputación?",
    answer:
      "Después de una operación completada, comprador y vendedor podrán dejar una valoración. Las reseñas estarán vinculadas a transacciones verificadas.",
  },
];

const initialTickets: SupportTicket[] = [
  {
    id: "D2J-S-2048",
    title:
      "Consulta sobre fondos retenidos",
    category: "wallet",
    status: "revision",
    updatedAt: "Hoy, 11:24",
    reference: "D2J-1042",
  },
  {
    id: "D2J-S-2031",
    title:
      "Entrega de producto confirmada",
    category: "compras",
    status: "resuelto",
    updatedAt: "29 jul, 18:40",
    reference: "D2J-1028",
  },
];

function getCategoryIcon(
  category: SupportCategory,
) {
  if (category === "compras") {
    return ShoppingCart;
  }

  if (category === "ventas") {
    return Store;
  }

  if (category === "wallet") {
    return WalletCards;
  }

  if (category === "seguridad") {
    return ShieldCheck;
  }

  return UserRound;
}

export default function SupportPageClient() {
  const [query, setQuery] = useState("");

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("todas");

  const [openFaqId, setOpenFaqId] =
    useState<number | null>(1);

  const [tickets, setTickets] =
    useState<SupportTicket[]>(
      initialTickets,
    );

  const [ticketModalOpen, setTicketModalOpen] =
    useState(false);

  const [ticketTitle, setTicketTitle] =
    useState("");

  const [ticketCategory, setTicketCategory] =
    useState<SupportCategory>("compras");

  const [ticketReference, setTicketReference] =
    useState("");

  const [ticketDescription, setTicketDescription] =
    useState("");

  const [toast, setToast] = useState("");

  const filteredFaqs = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    return faqItems.filter((faq) => {
      const matchesCategory =
        selectedCategory === "todas" ||
        faq.category === selectedCategory;

      const searchableText = [
        faq.question,
        faq.answer,
        categoryLabels[faq.category],
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery =
        normalizedQuery.length === 0 ||
        searchableText.includes(
          normalizedQuery,
        );

      return (
        matchesCategory &&
        matchesQuery
      );
    });
  }, [query, selectedCategory]);

  const openTickets = tickets.filter(
    (ticket) =>
      ticket.status !== "resuelto",
  ).length;

  function showMessage(message: string) {
    setToast(message);

    window.setTimeout(() => {
      setToast("");
    }, 2600);
  }

  function selectCategory(
    category: SupportCategory,
  ) {
    setSelectedCategory(category);

    window.requestAnimationFrame(() => {
      document
        .getElementById("preguntas-frecuentes")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });
  }

  function resetFilters() {
    setQuery("");
    setSelectedCategory("todas");
  }

  function openTicketForm(
    category?: SupportCategory,
  ) {
    if (category) {
      setTicketCategory(category);
    }

    setTicketModalOpen(true);
  }

  function closeTicketForm() {
    setTicketModalOpen(false);
    setTicketTitle("");
    setTicketCategory("compras");
    setTicketReference("");
    setTicketDescription("");
  }

  function submitTicket(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const cleanTitle =
      ticketTitle.trim();

    const cleanDescription =
      ticketDescription.trim();

    if (
      !cleanTitle ||
      !cleanDescription
    ) {
      showMessage(
        "Completa el asunto y la descripción del caso.",
      );
      return;
    }

    const newTicket: SupportTicket = {
      id: `D2J-S-${Date.now()
        .toString()
        .slice(-4)}`,
      title: cleanTitle,
      category: ticketCategory,
      status: "abierto",
      updatedAt: "Ahora",
      reference:
        ticketReference.trim() ||
        undefined,
    };

    setTickets((currentTickets) => [
      newTicket,
      ...currentTickets,
    ]);

    closeTicketForm();

    showMessage(
      `Ticket ${newTicket.id} creado correctamente.`,
    );

    window.requestAnimationFrame(() => {
      document
        .getElementById("mis-tickets")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });
  }

  return (
    <main className="support-page">
      <PlatformHeader
        active="soporte"
        onProfile={() =>
          showMessage(
            "El perfil completo será creado próximamente.",
          )
        }
      />

      <div className="support-container">
        <section className="support-hero">
          <div className="support-hero-grid" />
          <div className="support-hero-glow" />

          <div className="support-hero-content">
            <span className="support-eyebrow">
              <Headphones size={15} />
              Centro de ayuda
            </span>

            <h1>
              ¿Cómo podemos ayudarte?
            </h1>

            <p>
              Busca respuestas, revisa tus
              solicitudes o contacta con el
              equipo de soporte.
            </p>

            <div className="support-main-search">
              <Search size={20} />

              <input
                aria-label="Buscar ayuda"
                placeholder="Buscar una pregunta, pago, compra o problema..."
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
                  <X size={17} />
                </button>
              )}
            </div>

            <div className="support-hero-actions">
              <button
                type="button"
                onClick={() =>
                  openTicketForm()
                }
              >
                <Plus size={17} />
                Crear ticket
              </button>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById(
                      "mis-tickets",
                    )
                    ?.scrollIntoView({
                      behavior: "smooth",
                    })
                }
              >
                <FileText size={17} />
                Ver mis casos
              </button>
            </div>
          </div>

          <div className="support-hero-panel">
            <LifeBuoy size={42} />

            <div>
              <span>
                Casos que requieren atención
              </span>

              <strong>
                {openTickets}
              </strong>

              <small>
                Solicitudes abiertas o en revisión
              </small>
            </div>

            <div className="support-response-time">
              <Clock3 size={16} />

              <span>
                Respuesta estimada
              </span>

              <strong>
                Menos de 24 horas
              </strong>
            </div>
          </div>
        </section>

        <section className="support-stats">
          <article>
            <span>
              <CheckCircle2 size={21} />
            </span>

            <div>
              <strong>94%</strong>
              <small>
                Casos resueltos
              </small>
            </div>
          </article>

          <article>
            <span>
              <Clock3 size={21} />
            </span>

            <div>
              <strong>3 h</strong>
              <small>
                Tiempo promedio
              </small>
            </div>
          </article>

          <article>
            <span>
              <MessageCircle size={21} />
            </span>

            <div>
              <strong>24/7</strong>
              <small>
                Centro disponible
              </small>
            </div>
          </article>

          <article>
            <span>
              <ShieldCheck size={21} />
            </span>

            <div>
              <strong>Escrow</strong>
              <small>
                Protección planificada
              </small>
            </div>
          </article>
        </section>

        <section className="support-categories">
          <div className="support-section-heading">
            <div>
              <span>
                Explora por tema
              </span>

              <h2>
                Categorías de ayuda
              </h2>
            </div>
          </div>

          <div className="support-category-grid">
            <button
              type="button"
              onClick={() =>
                selectCategory("compras")
              }
            >
              <span className="purchases">
                <ShoppingCart size={26} />
              </span>

              <div>
                <strong>
                  Compras
                </strong>

                <small>
                  Pagos, entregas y confirmaciones.
                </small>
              </div>

              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              onClick={() =>
                selectCategory("ventas")
              }
            >
              <span className="sales">
                <Store size={26} />
              </span>

              <div>
                <strong>
                  Ventas
                </strong>

                <small>
                  Publicaciones, cobros y entregas.
                </small>
              </div>

              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              onClick={() =>
                selectCategory("wallet")
              }
            >
              <span className="payments">
                <WalletCards size={26} />
              </span>

              <div>
                <strong>
                  Wallet y pagos
                </strong>

                <small>
                  Saldos, depósitos y retiros.
                </small>
              </div>

              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              onClick={() =>
                selectCategory(
                  "seguridad",
                )
              }
            >
              <span className="security">
                <ShieldCheck size={26} />
              </span>

              <div>
                <strong>
                  Seguridad
                </strong>

                <small>
                  Disputas, estafas y protección.
                </small>
              </div>

              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              onClick={() =>
                selectCategory("cuenta")
              }
            >
              <span className="account">
                <UserRound size={26} />
              </span>

              <div>
                <strong>
                  Cuenta y perfil
                </strong>

                <small>
                  Verificación, acceso y reputación.
                </small>
              </div>

              <ArrowRight size={17} />
            </button>
          </div>
        </section>

        <section className="support-layout">
          <section
            className="support-faq-panel"
            id="preguntas-frecuentes"
          >
            <div className="support-panel-heading">
              <div>
                <span>
                  Centro de conocimiento
                </span>

                <h2>
                  Preguntas frecuentes
                </h2>
              </div>

              <span>
                {filteredFaqs.length} resultados
              </span>
            </div>

            <div className="support-faq-toolbar">
              <div className="support-category-filter">
                {[
                  {
                    value: "todas",
                    label: "Todas",
                  },
                  {
                    value: "compras",
                    label: "Compras",
                  },
                  {
                    value: "ventas",
                    label: "Ventas",
                  },
                  {
                    value: "wallet",
                    label: "Wallet",
                  },
                  {
                    value: "seguridad",
                    label: "Seguridad",
                  },
                  {
                    value: "cuenta",
                    label: "Cuenta",
                  },
                ].map((item) => (
                  <button
                    className={
                      selectedCategory ===
                      item.value
                        ? "active"
                        : ""
                    }
                    type="button"
                    key={item.value}
                    onClick={() =>
                      setSelectedCategory(
                        item.value as CategoryFilter,
                      )
                    }
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {(query ||
                selectedCategory !==
                  "todas") && (
                <button
                  className="support-reset"
                  type="button"
                  onClick={resetFilters}
                >
                  Restablecer
                </button>
              )}
            </div>

            {filteredFaqs.length > 0 ? (
              <div className="support-faq-list">
                {filteredFaqs.map((faq) => {
                  const CategoryIcon =
                    getCategoryIcon(
                      faq.category,
                    );

                  const isOpen =
                    openFaqId === faq.id;

                  return (
                    <article
                      className={`support-faq-item ${
                        isOpen
                          ? "open"
                          : ""
                      }`}
                      key={faq.id}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaqId(
                            isOpen
                              ? null
                              : faq.id,
                          )
                        }
                      >
                        <span>
                          <CategoryIcon
                            size={19}
                          />
                        </span>

                        <div>
                          <small>
                            {
                              categoryLabels[
                                faq.category
                              ]
                            }
                          </small>

                          <strong>
                            {faq.question}
                          </strong>
                        </div>

                        <ChevronDown
                          size={19}
                        />
                      </button>

                      {isOpen && (
                        <div className="support-faq-answer">
                          <p>
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="support-empty">
                <Search size={40} />

                <h3>
                  No encontramos respuestas
                </h3>

                <p>
                  Cambia la búsqueda o crea un
                  ticket para recibir ayuda.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    openTicketForm()
                  }
                >
                  Crear ticket
                </button>
              </div>
            )}
          </section>

          <aside className="support-side-column">
            <section
              className="support-tickets-panel"
              id="mis-tickets"
            >
              <div className="support-side-heading">
                <FileText size={20} />

                <div>
                  <h2>
                    Mis solicitudes
                  </h2>

                  <span>
                    Seguimiento de casos
                  </span>
                </div>
              </div>

              <div className="support-ticket-list">
                {tickets.map((ticket) => (
                  <button
                    type="button"
                    key={ticket.id}
                    onClick={() =>
                      showMessage(
                        `Abriendo el caso ${ticket.id}. El detalle completo se conectará con Supabase.`,
                      )
                    }
                  >
                    <div className="support-ticket-top">
                      <span>
                        {ticket.id}
                      </span>

                      <small
                        className={
                          ticket.status
                        }
                      >
                        {
                          statusLabels[
                            ticket.status
                          ]
                        }
                      </small>
                    </div>

                    <strong>
                      {ticket.title}
                    </strong>

                    <div className="support-ticket-bottom">
                      <span>
                        {
                          categoryLabels[
                            ticket.category
                          ]
                        }
                      </span>

                      <span>
                        {ticket.updatedAt}
                      </span>
                    </div>

                    {ticket.reference && (
                      <small className="support-ticket-reference">
                        Operación:{" "}
                        {ticket.reference}
                      </small>
                    )}
                  </button>
                ))}
              </div>

              <button
                className="support-new-ticket"
                type="button"
                onClick={() =>
                  openTicketForm()
                }
              >
                <Plus size={16} />
                Nueva solicitud
              </button>
            </section>

            <section className="support-security-card">
              <ShieldCheck size={26} />

              <div>
                <strong>
                  ¿Problema con una operación?
                </strong>

                <p>
                  Conserva mensajes, capturas y
                  referencias antes de crear una
                  disputa.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    openTicketForm(
                      "seguridad",
                    )
                  }
                >
                  Reportar un problema
                </button>
              </div>
            </section>

            <section className="support-contact-card">
              <Headphones size={26} />

              <div>
                <strong>
                  Atención personalizada
                </strong>

                <p>
                  Nuestro equipo revisará las
                  solicitudes según su prioridad.
                </p>

                <span>
                  <BadgeCheck size={14} />
                  Equipo oficial de D2JPS
                </span>
              </div>
            </section>
          </aside>
        </section>
      </div>

      {ticketModalOpen && (
        <div
          className="support-modal-backdrop"
          role="presentation"
          onMouseDown={closeTicketForm}
        >
          <section
            className="support-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-ticket-title"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <button
              className="support-modal-close"
              type="button"
              aria-label="Cerrar formulario"
              onClick={closeTicketForm}
            >
              <X size={19} />
            </button>

            <div className="support-modal-heading">
              <span>
                <LifeBuoy size={23} />
              </span>

              <div>
                <small>
                  Nueva solicitud
                </small>

                <h2 id="support-ticket-title">
                  Contactar con soporte
                </h2>
              </div>
            </div>

            <form
              className="support-ticket-form"
              onSubmit={submitTicket}
            >
              <label>
                <span>
                  Asunto del caso *
                </span>

                <input
                  placeholder="Ejemplo: No recibí el producto"
                  value={ticketTitle}
                  onChange={(event) =>
                    setTicketTitle(
                      event.target.value,
                    )
                  }
                />
              </label>

              <div className="support-form-grid">
                <label>
                  <span>
                    Categoría *
                  </span>

                  <select
                    value={ticketCategory}
                    onChange={(event) =>
                      setTicketCategory(
                        event.target
                          .value as SupportCategory,
                      )
                    }
                  >
                    <option value="compras">
                      Compras
                    </option>

                    <option value="ventas">
                      Ventas
                    </option>

                    <option value="wallet">
                      Wallet y pagos
                    </option>

                    <option value="seguridad">
                      Seguridad
                    </option>

                    <option value="cuenta">
                      Cuenta y perfil
                    </option>
                  </select>
                </label>

                <label>
                  <span>
                    Número de operación
                  </span>

                  <input
                    placeholder="Ejemplo: D2J-1048"
                    value={ticketReference}
                    onChange={(event) =>
                      setTicketReference(
                        event.target.value,
                      )
                    }
                  />
                </label>
              </div>

              <label>
                <span>
                  Describe el problema *
                </span>

                <textarea
                  rows={6}
                  placeholder="Explícanos qué ocurrió y qué solución necesitas..."
                  value={ticketDescription}
                  onChange={(event) =>
                    setTicketDescription(
                      event.target.value,
                    )
                  }
                />

                <small>
                  {
                    ticketDescription.length
                  }
                  /1000 caracteres
                </small>
              </label>

              <div className="support-form-warning">
                <AlertTriangle size={18} />

                <span>
                  No compartas contraseñas,
                  códigos de seguridad ni datos
                  bancarios dentro del ticket.
                </span>
              </div>

              <div className="support-modal-actions">
                <button
                  type="button"
                  onClick={closeTicketForm}
                >
                  Cancelar
                </button>

                <button type="submit">
                  <Send size={16} />
                  Enviar solicitud
                </button>
              </div>
            </form>
          </section>
        </div>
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