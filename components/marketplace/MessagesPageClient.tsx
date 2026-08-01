"use client";

import Link from "next/link";
import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  BadgeCheck,
  CheckCheck,
  ChevronLeft,
  Clock3,
  Gamepad2,
  MessageCircle,
  MoreHorizontal,
  PackageOpen,
  Paperclip,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Star,
  Store,
  UserRound,
  X,
} from "lucide-react";

import PlatformHeader from "@/components/layout/PlatformHeader";

type MessageSender = "me" | "them";

type ChatMessage = {
  id: number;
  sender: MessageSender;
  text: string;
  time: string;
  read?: boolean;
};

type Conversation = {
  id: number;
  user: string;
  initials: string;
  role: string;
  online: boolean;
  verified: boolean;
  productId: number;
  productName: string;
  game: string;
  price: string;
  delivery: string;
  lastMessage: string;
  lastMessageTime: string;
  unread: number;
  rating: string;
  operations: string;
  avatarClass: string;
  messages: ChatMessage[];
};

const initialConversations: Conversation[] = [
  {
    id: 1,
    user: "LadderGod",
    initials: "LA",
    role: "Vendedor",
    online: true,
    verified: true,
    productId: 1,
    productName: "Grief Phase Blade",
    game: "Diablo II: Resurrected",
    price: "$18.50",
    delivery: "Entrega aproximada: 5 min",
    lastMessage:
      "Perfecto, puedo entregarte el objeto ahora mismo.",
    lastMessageTime: "10:42",
    unread: 2,
    rating: "5.0",
    operations: "2,345",
    avatarClass: "purple",
    messages: [
      {
        id: 1,
        sender: "them",
        text: "Hola, vi que estás interesado en Grief Phase Blade.",
        time: "10:31",
        read: true,
      },
      {
        id: 2,
        sender: "me",
        text: "Sí, ¿todavía está disponible?",
        time: "10:34",
        read: true,
      },
      {
        id: 3,
        sender: "them",
        text: "Sí, todavía está disponible. La entrega se realiza dentro de Diablo II.",
        time: "10:37",
        read: true,
      },
      {
        id: 4,
        sender: "me",
        text: "Perfecto. ¿Puedes entregarlo ahora?",
        time: "10:40",
        read: true,
      },
      {
        id: 5,
        sender: "them",
        text: "Perfecto, puedo entregarte el objeto ahora mismo.",
        time: "10:42",
      },
    ],
  },
  {
    id: 2,
    user: "D2Trader",
    initials: "D2",
    role: "Vendedor",
    online: false,
    verified: true,
    productId: 2,
    productName: "Enigma Mage Plate",
    game: "Diablo II: Resurrected",
    price: "$24.90",
    delivery: "Entrega aproximada: 10 min",
    lastMessage:
      "Te enviaré el nombre de la partida cuando esté listo.",
    lastMessageTime: "09:18",
    unread: 0,
    rating: "4.9",
    operations: "1,987",
    avatarClass: "blue",
    messages: [
      {
        id: 1,
        sender: "me",
        text: "Hola, me interesa la armadura.",
        time: "09:01",
        read: true,
      },
      {
        id: 2,
        sender: "them",
        text: "Hola. Sí, puedo prepararla en unos minutos.",
        time: "09:04",
        read: true,
      },
      {
        id: 3,
        sender: "them",
        text: "Te enviaré el nombre de la partida cuando esté listo.",
        time: "09:18",
        read: true,
      },
    ],
  },
  {
    id: 3,
    user: "ExileVault",
    initials: "EX",
    role: "Vendedor",
    online: true,
    verified: true,
    productId: 3,
    productName: "Mirror of Kalandra",
    game: "Path of Exile 2",
    price: "$42.00",
    delivery: "Entrega inmediata",
    lastMessage:
      "La operación quedó completada correctamente.",
    lastMessageTime: "Ayer",
    unread: 0,
    rating: "4.9",
    operations: "1,654",
    avatarClass: "cyan",
    messages: [
      {
        id: 1,
        sender: "them",
        text: "Ya estoy disponible para hacer la entrega.",
        time: "18:20",
        read: true,
      },
      {
        id: 2,
        sender: "me",
        text: "Perfecto, ya estoy dentro del juego.",
        time: "18:22",
        read: true,
      },
      {
        id: 3,
        sender: "them",
        text: "La operación quedó completada correctamente.",
        time: "18:31",
        read: true,
      },
    ],
  },
  {
    id: 4,
    user: "AzerothMarket",
    initials: "AZ",
    role: "Vendedor",
    online: false,
    verified: true,
    productId: 4,
    productName: "Spectral Tiger",
    game: "World of Warcraft",
    price: "$125.00",
    delivery: "Entrega aproximada: 15 min",
    lastMessage:
      "Podemos coordinar el servidor y el horario de entrega.",
    lastMessageTime: "30 jul",
    unread: 0,
    rating: "4.8",
    operations: "1,234",
    avatarClass: "green",
    messages: [
      {
        id: 1,
        sender: "me",
        text: "¿La montura funciona en cualquier servidor?",
        time: "14:02",
        read: true,
      },
      {
        id: 2,
        sender: "them",
        text: "Depende de la región de tu cuenta.",
        time: "14:08",
        read: true,
      },
      {
        id: 3,
        sender: "them",
        text: "Podemos coordinar el servidor y el horario de entrega.",
        time: "14:11",
        read: true,
      },
    ],
  },
];

function getCurrentTime() {
  return new Intl.DateTimeFormat("es-EC", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

export default function MessagesPageClient() {
  const [conversations, setConversations] =
    useState<Conversation[]>(initialConversations);

  const [selectedConversationId, setSelectedConversationId] =
    useState(initialConversations[0].id);

  const [query, setQuery] = useState("");
  const [messageText, setMessageText] = useState("");
  const [toast, setToast] = useState("");
  const [mobileChatVisible, setMobileChatVisible] =
    useState(false);

  const selectedConversation =
    conversations.find(
      (conversation) =>
        conversation.id === selectedConversationId,
    ) ?? conversations[0];

  const filteredConversations = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    if (!normalizedQuery) {
      return conversations;
    }

    return conversations.filter((conversation) => {
      const searchableText = [
        conversation.user,
        conversation.productName,
        conversation.game,
        conversation.lastMessage,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [conversations, query]);

  const unreadMessages = conversations.reduce(
    (total, conversation) =>
      total + conversation.unread,
    0,
  );

  function showMessage(message: string) {
    setToast(message);

    window.setTimeout(() => {
      setToast("");
    }, 2600);
  }

  function selectConversation(conversationId: number) {
    setSelectedConversationId(conversationId);
    setMobileChatVisible(true);

    setConversations((currentConversations) =>
      currentConversations.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              unread: 0,
            }
          : conversation,
      ),
    );
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanMessage = messageText.trim();

    if (!cleanMessage) {
      return;
    }

    const newMessage: ChatMessage = {
      id: Date.now(),
      sender: "me",
      text: cleanMessage,
      time: getCurrentTime(),
      read: true,
    };

    setConversations((currentConversations) =>
      currentConversations.map((conversation) =>
        conversation.id === selectedConversationId
          ? {
              ...conversation,
              lastMessage: cleanMessage,
              lastMessageTime: "Ahora",
              messages: [
                ...conversation.messages,
                newMessage,
              ],
            }
          : conversation,
      ),
    );

    setMessageText("");
  }

  return (
    <main className="messages-page">
      <PlatformHeader
        active="mensajes"
        onSupport={() =>
          showMessage(
            "La sección de Soporte será creada próximamente.",
          )
        }
        onProfile={() =>
          showMessage(
            "El perfil completo será creado próximamente.",
          )
        }
      />

      <div className="messages-container">
        <section className="messages-heading">
          <div>
            <span className="messages-eyebrow">
              <MessageCircle size={15} />
              Centro de comunicación
            </span>

            <h1>Mensajes</h1>

            <p>
              Coordina compras, ventas y entregas con
              otros jugadores.
            </p>
          </div>

          <div className="messages-heading-stat">
            <MessageCircle size={22} />

            <div>
              <strong>{unreadMessages}</strong>
              <span>Mensajes sin leer</span>
            </div>
          </div>
        </section>

        <section className="messages-layout">
          <aside
            className={`messages-sidebar ${
              mobileChatVisible
                ? "mobile-hidden"
                : ""
            }`}
          >
            <div className="messages-sidebar-heading">
              <div>
                <span>Conversaciones</span>
                <strong>
                  {conversations.length} chats
                </strong>
              </div>

              <button
                type="button"
                aria-label="Nueva conversación"
                onClick={() =>
                  showMessage(
                    "Las conversaciones nuevas se iniciarán desde una publicación.",
                  )
                }
              >
                +
              </button>
            </div>

            <div className="messages-search">
              <Search size={16} />

              <input
                aria-label="Buscar conversaciones"
                placeholder="Buscar usuario o producto..."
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
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="messages-conversation-list">
              {filteredConversations.length > 0 ? (
                filteredConversations.map(
                  (conversation) => (
                    <button
                      className={`conversation-card ${
                        selectedConversationId ===
                        conversation.id
                          ? "active"
                          : ""
                      }`}
                      type="button"
                      key={conversation.id}
                      onClick={() =>
                        selectConversation(
                          conversation.id,
                        )
                      }
                    >
                      <span
                        className={`conversation-avatar ${conversation.avatarClass}`}
                      >
                        {conversation.initials}

                        {conversation.online && (
                          <i />
                        )}
                      </span>

                      <span className="conversation-information">
                        <span className="conversation-top">
                          <strong>
                            {conversation.user}
                          </strong>

                          <small>
                            {
                              conversation.lastMessageTime
                            }
                          </small>
                        </span>

                        <span className="conversation-product">
                          {conversation.productName}
                        </span>

                        <span className="conversation-preview">
                          {conversation.lastMessage}
                        </span>
                      </span>

                      {conversation.unread > 0 && (
                        <span className="conversation-unread">
                          {conversation.unread}
                        </span>
                      )}
                    </button>
                  ),
                )
              ) : (
                <div className="messages-no-results">
                  <Search size={30} />
                  <strong>
                    No encontramos conversaciones
                  </strong>
                  <span>
                    Prueba con otra búsqueda.
                  </span>
                </div>
              )}
            </div>
          </aside>

          <section
            className={`messages-chat ${
              mobileChatVisible
                ? "mobile-visible"
                : ""
            }`}
          >
            <header className="chat-header">
              <button
                className="chat-mobile-back"
                type="button"
                aria-label="Volver a conversaciones"
                onClick={() =>
                  setMobileChatVisible(false)
                }
              >
                <ChevronLeft size={20} />
              </button>

              <span
                className={`conversation-avatar ${selectedConversation.avatarClass}`}
              >
                {selectedConversation.initials}

                {selectedConversation.online && <i />}
              </span>

              <div className="chat-user-information">
                <div>
                  <strong>
                    {selectedConversation.user}
                  </strong>

                  {selectedConversation.verified && (
                    <BadgeCheck size={14} />
                  )}
                </div>

                <span>
                  {selectedConversation.online
                    ? "En línea"
                    : "Desconectado"}
                </span>
              </div>

              <div className="chat-product-shortcut">
                <PackageOpen size={17} />

                <div>
                  <span>
                    Conversación sobre
                  </span>

                  <strong>
                    {
                      selectedConversation.productName
                    }
                  </strong>
                </div>
              </div>

              <button
                className="chat-options"
                type="button"
                aria-label="Opciones"
                onClick={() =>
                  showMessage(
                    "Las opciones del chat serán añadidas posteriormente.",
                  )
                }
              >
                <MoreHorizontal size={20} />
              </button>
            </header>

            <div className="chat-protection-banner">
              <ShieldCheck size={18} />

              <span>
                Mantén la conversación dentro de
                D2JPS para conservar el registro de
                la operación.
              </span>
            </div>

            <div className="chat-messages">
              <div className="chat-date-divider">
                <span>Hoy</span>
              </div>

              {selectedConversation.messages.map(
                (message) => (
                  <div
                    className={`chat-message-row ${message.sender}`}
                    key={message.id}
                  >
                    <div className="chat-message-bubble">
                      <p>{message.text}</p>

                      <span>
                        {message.time}

                        {message.sender === "me" && (
                          <CheckCheck
                            size={13}
                            className={
                              message.read
                                ? "read"
                                : ""
                            }
                          />
                        )}
                      </span>
                    </div>
                  </div>
                ),
              )}
            </div>

            <form
              className="chat-composer"
              onSubmit={sendMessage}
            >
              <button
                type="button"
                aria-label="Adjuntar archivo"
                onClick={() =>
                  showMessage(
                    "Los archivos se habilitarán durante la conexión del backend.",
                  )
                }
              >
                <Paperclip size={19} />
              </button>

              <div className="chat-input">
                <input
                  aria-label="Escribir mensaje"
                  placeholder={`Escribe a ${selectedConversation.user}...`}
                  value={messageText}
                  onChange={(event) =>
                    setMessageText(event.target.value)
                  }
                />

                <button
                  type="button"
                  aria-label="Añadir emoji"
                  onClick={() =>
                    showMessage(
                      "El selector de emojis será añadido posteriormente.",
                    )
                  }
                >
                  <Smile size={18} />
                </button>
              </div>

              <button
                className="chat-send-button"
                type="submit"
                aria-label="Enviar mensaje"
                disabled={!messageText.trim()}
              >
                <Send size={18} />
              </button>
            </form>
          </section>

          <aside className="messages-details">
            <section className="message-product-panel">
              <div className="message-product-art">
                <PackageOpen
                  size={55}
                  strokeWidth={1.2}
                />
              </div>

              <span>
                {selectedConversation.game}
              </span>

              <h2>
                {selectedConversation.productName}
              </h2>

              <strong>
                {selectedConversation.price}
              </strong>

              <div className="message-product-data">
                <article>
                  <Gamepad2 size={15} />

                  <div>
                    <span>Juego</span>
                    <strong>
                      {selectedConversation.game}
                    </strong>
                  </div>
                </article>

                <article>
                  <Clock3 size={15} />

                  <div>
                    <span>Entrega</span>
                    <strong>
                      {
                        selectedConversation.delivery
                      }
                    </strong>
                  </div>
                </article>
              </div>

              <Link
                href={`/producto/${selectedConversation.productId}`}
              >
                Ver publicación
              </Link>
            </section>

            <section className="message-user-panel">
              <div className="message-user-heading">
                <span
                  className={`conversation-avatar ${selectedConversation.avatarClass}`}
                >
                  {selectedConversation.initials}
                </span>

                <div>
                  <strong>
                    {selectedConversation.user}
                  </strong>

                  <span>
                    <BadgeCheck size={13} />
                    Perfil verificado
                  </span>
                </div>
              </div>

              <div className="message-user-stats">
                <article>
                  <Star size={15} />

                  <strong>
                    {selectedConversation.rating}
                  </strong>

                  <span>Calificación</span>
                </article>

                <article>
                  <Store size={15} />

                  <strong>
                    {
                      selectedConversation.operations
                    }
                  </strong>

                  <span>Operaciones</span>
                </article>
              </div>

              <button
                type="button"
                onClick={() =>
                  showMessage(
                    "El perfil completo del vendedor será creado próximamente.",
                  )
                }
              >
                <UserRound size={16} />
                Ver perfil del vendedor
              </button>
            </section>

            <section className="message-safety-panel">
              <ShieldCheck size={22} />

              <div>
                <strong>
                  Evita pagos externos
                </strong>

                <span>
                  No envíes dinero ni información
                  personal fuera de la plataforma.
                </span>
              </div>
            </section>
          </aside>
        </section>
      </div>

      {toast && (
        <div className="marketplace-toast">
          <span>✓</span>
          <p>{toast}</p>
        </div>
      )}
    </main>
  );
}