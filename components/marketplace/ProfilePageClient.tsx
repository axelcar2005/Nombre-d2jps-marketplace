"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  BadgeCheck,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock3,
  Crown,
  Edit3,
  Gamepad2,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  PackageCheck,
  Save,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Trophy,
  UserRound,
  X,
} from "lucide-react";

import PlatformHeader from "@/components/layout/PlatformHeader";

import { useCurrentUser } from "@/hooks/useCurrentUser";
import { createClient } from "@/lib/supabase/client";

import {
  offers,
  type MarketplaceProduct,
} from "@/data/mockData";

type ProfileTab =
  | "resumen"
  | "publicaciones"
  | "actividad"
  | "seguridad";

type ActivityItem = {
  id: number;
  title: string;
  description: string;
  date: string;
  type:
    | "purchase"
    | "sale"
    | "review"
    | "message";
};

const DEFAULT_DESCRIPTION =
  "Jugador y comerciante digital. Interesado en videojuegos y mercados de objetos digitales.";

const recentActivity: ActivityItem[] = [
  {
    id: 1,
    title: "Compra completada",
    description:
      "Recibiste Grief Phase Blade correctamente.",
    date: "Hoy, 10:48",
    type: "purchase",
  },
  {
    id: 2,
    title: "Venta completada",
    description:
      "Se liberó el pago de Enigma Mage Plate.",
    date: "Hoy, 09:18",
    type: "sale",
  },
  {
    id: 3,
    title: "Nueva valoración",
    description:
      "LadderGod dejó una valoración de 5 estrellas.",
    date: "Ayer, 18:20",
    type: "review",
  },
  {
    id: 4,
    title: "Mensaje recibido",
    description:
      "ExileVault respondió sobre Mirror of Kalandra.",
    date: "30 jul, 19:04",
    type: "message",
  },
];

const safeOffers: MarketplaceProduct[] =
  Array.isArray(offers)
    ? offers
    : [];

function getActivityIcon(
  type: ActivityItem["type"],
) {
  if (type === "purchase") {
    return ShoppingBag;
  }

  if (type === "sale") {
    return Store;
  }

  if (type === "review") {
    return Star;
  }

  return MessageCircle;
}

function getMetadataText(
  value: unknown,
  fallback = "",
) {
  if (
    typeof value === "string" &&
    value.trim().length > 0
  ) {
    return value.trim();
  }

  return fallback;
}

function formatMemberSince(
  createdAt?: string,
) {
  if (!createdAt) {
    return "Fecha no disponible";
  }

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  const formatted =
    new Intl.DateTimeFormat("es-EC", {
      month: "long",
      year: "numeric",
    }).format(date);

  return (
    formatted.charAt(0).toUpperCase() +
    formatted.slice(1)
  );
}

function getReadableProfileError(
  message: string,
) {
  const normalized =
    message.toLowerCase();

  if (
    normalized.includes(
      "email address is invalid",
    ) ||
    normalized.includes(
      "invalid email",
    )
  ) {
    return "El correo electrónico no es válido.";
  }

  if (
    normalized.includes(
      "email rate limit",
    ) ||
    normalized.includes(
      "rate limit",
    )
  ) {
    return "Se realizaron demasiadas solicitudes. Espera unos minutos.";
  }

  if (
    normalized.includes(
      "user already registered",
    )
  ) {
    return "Ese correo ya está registrado en otra cuenta.";
  }

  if (
    normalized.includes(
      "same password",
    )
  ) {
    return "No se realizaron cambios en la cuenta.";
  }

  console.error(
    "Error actualizando el perfil:",
    message,
  );

  return "No fue posible actualizar el perfil. Inténtalo nuevamente.";
}

export default function ProfilePageClient() {
  const router = useRouter();

  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const {
    user,
    username,
    email: authenticatedEmail,
    initials,
    isLoading,
    signOut,
  } = useCurrentUser();

  const [activeTab, setActiveTab] =
    useState<ProfileTab>("resumen");

  const [isEditing, setIsEditing] =
    useState(false);

  const [isSaving, setIsSaving] =
    useState(false);

  const [
    isSigningOut,
    setIsSigningOut,
  ] = useState(false);

  const [displayName, setDisplayName] =
    useState("");

  const [description, setDescription] =
    useState(DEFAULT_DESCRIPTION);

  const [location, setLocation] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [draftName, setDraftName] =
    useState("");

  const [
    draftDescription,
    setDraftDescription,
  ] = useState("");

  const [
    draftLocation,
    setDraftLocation,
  ] = useState("");

  const [draftEmail, setDraftEmail] =
    useState("");

  const [toast, setToast] =
    useState("");

  const profileProducts = useMemo(
    () => safeOffers.slice(0, 3),
    [],
  );

  const memberSince = useMemo(
    () =>
      formatMemberSince(
        user?.created_at,
      ),
    [user?.created_at],
  );

  const emailVerified = Boolean(
    user?.email_confirmed_at,
  );

  const securityScore =
    emailVerified ? 50 : 25;

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    const metadata =
      user.user_metadata ?? {};

    const savedDescription =
      getMetadataText(
        metadata.description,
        DEFAULT_DESCRIPTION,
      );

    const savedLocation =
      getMetadataText(
        metadata.location,
      );

    setDisplayName(username);
    setDescription(savedDescription);
    setLocation(savedLocation);
    setEmail(authenticatedEmail);
  }, [
    authenticatedEmail,
    isLoading,
    router,
    user,
    username,
  ]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer =
      window.setTimeout(() => {
        setToast("");
      }, 3600);

    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  function showMessage(
    message: string,
  ) {
    setToast(message);
  }

  function openEditModal() {
    setDraftName(displayName);
    setDraftDescription(description);
    setDraftLocation(location);
    setDraftEmail(email);
    setIsEditing(true);
  }

  function closeEditModal() {
    if (isSaving) {
      return;
    }

    setIsEditing(false);
  }

  async function saveProfile(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!user || isSaving) {
      return;
    }

    const cleanName =
      draftName.trim();

    const cleanDescription =
      draftDescription.trim();

    const cleanLocation =
      draftLocation.trim();

    const cleanEmail =
      draftEmail
        .trim()
        .toLowerCase();

    if (
      !cleanName ||
      !cleanDescription ||
      !cleanEmail
    ) {
      showMessage(
        "Completa el nombre, descripción y correo.",
      );
      return;
    }

    if (cleanName.length < 3) {
      showMessage(
        "El nombre debe tener al menos 3 caracteres.",
      );
      return;
    }

    if (
      !/^[a-zA-Z0-9_-]+$/.test(
        cleanName,
      )
    ) {
      showMessage(
        "El nombre solo puede contener letras, números, guiones y guiones bajos.",
      );
      return;
    }

    const currentEmail =
      user.email?.toLowerCase() ?? "";

    const emailChanged =
      cleanEmail !== currentEmail;

    const updatePayload: {
      email?: string;
      data: Record<string, unknown>;
    } = {
      data: {
        ...(user.user_metadata ?? {}),
        username: cleanName,
        display_name: cleanName,
        description: cleanDescription,
        location: cleanLocation,
      },
    };

    if (emailChanged) {
      updatePayload.email = cleanEmail;
    }

    setIsSaving(true);

    try {
      const {
        data,
        error,
      } =
        await supabase.auth.updateUser(
          updatePayload,
        );

      if (error) {
        showMessage(
          getReadableProfileError(
            error.message,
          ),
        );
        return;
      }

      if (!data.user) {
        showMessage(
          "Supabase no devolvió los datos actualizados.",
        );
        return;
      }

      setDisplayName(cleanName);
      setDescription(cleanDescription);
      setLocation(cleanLocation);

      setEmail(
        data.user.email ??
          authenticatedEmail,
      );

      setIsEditing(false);

      if (emailChanged) {
        showMessage(
          "Perfil actualizado. Revisa tu correo para confirmar el nuevo correo electrónico.",
        );
      } else {
        showMessage(
          "Perfil actualizado correctamente.",
        );
      }

      router.refresh();
    } catch (error) {
      console.error(
        "Error inesperado actualizando el perfil:",
        error,
      );

      showMessage(
        "Ocurrió un error inesperado al guardar los cambios.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSignOut() {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);

    const error =
      await signOut();

    if (error) {
      showMessage(
        "No fue posible cerrar la sesión.",
      );

      setIsSigningOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  if (isLoading) {
    return (
      <main className="profile-page">
        <PlatformHeader active="perfil" />

        <div className="profile-container">
          <section className="profile-panel">
            <div className="profile-panel-heading">
              <div>
                <span>
                  Cuenta de D2JPS
                </span>

                <h2>
                  Cargando perfil...
                </h2>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="profile-page">
      <PlatformHeader active="perfil" />

      <div className="profile-container">
        <section className="profile-hero">
          <div className="profile-hero-grid" />
          <div className="profile-hero-glow" />

          <div className="profile-main-information">
            <div className="profile-avatar-large">
              {initials}

              <button
                type="button"
                aria-label="Cambiar foto"
                onClick={() =>
                  showMessage(
                    "La carga de avatar se conectará más adelante con Supabase Storage.",
                  )
                }
              >
                <Camera size={16} />
              </button>
            </div>

            <div className="profile-identity">
              <span className="profile-eyebrow">
                {emailVerified ? (
                  <ShieldCheck size={15} />
                ) : (
                  <Clock3 size={15} />
                )}

                {emailVerified
                  ? "Cuenta confirmada"
                  : "Correo pendiente"}
              </span>

              <div className="profile-name-row">
                <h1>{displayName}</h1>

                {emailVerified && (
                  <BadgeCheck size={23} />
                )}
              </div>

              <p>{description}</p>

              <div className="profile-meta">
                <span>
                  <MapPin size={14} />

                  {location ||
                    "Sin ubicación"}
                </span>

                <span>
                  <CalendarDays size={14} />

                  Miembro desde{" "}
                  {memberSince.toLowerCase()}
                </span>

                <span>
                  <Clock3 size={14} />
                  Respuesta sin calcular
                </span>
              </div>
            </div>
          </div>

          <div className="profile-hero-actions">
            <button
              type="button"
              onClick={openEditModal}
            >
              <Edit3 size={16} />
              Editar perfil
            </button>

            <Link href="/reputacion">
              <Trophy size={16} />
              Ver reputación
            </Link>
          </div>
        </section>

        <section className="profile-stats">
          <article>
            <span className="profile-stat-icon purple">
              <PackageCheck size={22} />
            </span>

            <div>
              <span>
                Operaciones completadas
              </span>

              <strong>42</strong>

              <small>
                Datos de demostración
              </small>
            </div>
          </article>

          <article>
            <span className="profile-stat-icon green">
              <Star size={22} />
            </span>

            <div>
              <span>Calificación</span>

              <strong>4.8/5</strong>

              <small>
                Datos de demostración
              </small>
            </div>
          </article>

          <article>
            <span className="profile-stat-icon cyan">
              <Store size={22} />
            </span>

            <div>
              <span>Publicaciones</span>

              <strong>
                {profileProducts.length}
              </strong>

              <small>
                Publicaciones de muestra
              </small>
            </div>
          </article>

          <article>
            <span className="profile-stat-icon gold">
              <Crown size={22} />
            </span>

            <div>
              <span>
                Estado de la cuenta
              </span>

              <strong>
                {emailVerified
                  ? "Confirmada"
                  : "Pendiente"}
              </strong>

              <small>
                Supabase Authentication
              </small>
            </div>
          </article>
        </section>

        <nav className="profile-tabs">
          <button
            className={
              activeTab === "resumen"
                ? "active"
                : ""
            }
            type="button"
            onClick={() =>
              setActiveTab("resumen")
            }
          >
            <UserRound size={16} />
            Resumen
          </button>

          <button
            className={
              activeTab === "publicaciones"
                ? "active"
                : ""
            }
            type="button"
            onClick={() =>
              setActiveTab(
                "publicaciones",
              )
            }
          >
            <Store size={16} />
            Publicaciones
          </button>

          <button
            className={
              activeTab === "actividad"
                ? "active"
                : ""
            }
            type="button"
            onClick={() =>
              setActiveTab("actividad")
            }
          >
            <Clock3 size={16} />
            Actividad
          </button>

          <button
            className={
              activeTab === "seguridad"
                ? "active"
                : ""
            }
            type="button"
            onClick={() =>
              setActiveTab("seguridad")
            }
          >
            <ShieldCheck size={16} />
            Seguridad
          </button>
        </nav>

        {activeTab === "resumen" && (
          <section className="profile-layout">
            <div className="profile-main-column">
              <section className="profile-panel">
                <div className="profile-panel-heading">
                  <div>
                    <span>
                      Información pública
                    </span>

                    <h2>Sobre mí</h2>
                  </div>

                  <button
                    type="button"
                    onClick={openEditModal}
                  >
                    <Edit3 size={15} />
                    Editar
                  </button>
                </div>

                <p className="profile-biography">
                  {description}
                </p>

                <div className="profile-information-grid">
                  <article>
                    <Mail size={18} />

                    <div>
                      <span>Correo</span>

                      <strong>
                        {email}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <MapPin size={18} />

                    <div>
                      <span>Ubicación</span>

                      <strong>
                        {location ||
                          "No especificada"}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <CalendarDays size={18} />

                    <div>
                      <span>Registro</span>

                      <strong>
                        {memberSince}
                      </strong>
                    </div>
                  </article>

                  <article>
                    <CheckCircle2 size={18} />

                    <div>
                      <span>Estado</span>

                      <strong>
                        {emailVerified
                          ? "Correo confirmado"
                          : "Confirmación pendiente"}
                      </strong>
                    </div>
                  </article>
                </div>
              </section>

              <section className="profile-panel">
                <div className="profile-panel-heading">
                  <div>
                    <span>
                      Historial de muestra
                    </span>

                    <h2>
                      Última actividad
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab(
                        "actividad",
                      )
                    }
                  >
                    Ver todo
                  </button>
                </div>

                <div className="profile-activity-list">
                  {recentActivity
                    .slice(0, 3)
                    .map((activity) => {
                      const ActivityIcon =
                        getActivityIcon(
                          activity.type,
                        );

                      return (
                        <article
                          key={activity.id}
                        >
                          <span
                            className={`profile-activity-icon ${activity.type}`}
                          >
                            <ActivityIcon
                              size={18}
                            />
                          </span>

                          <div>
                            <strong>
                              {activity.title}
                            </strong>

                            <p>
                              {
                                activity.description
                              }
                            </p>
                          </div>

                          <time>
                            {activity.date}
                          </time>
                        </article>
                      );
                    })}
                </div>
              </section>
            </div>

            <aside className="profile-side-column">
              <section className="profile-panel">
                <div className="profile-side-heading">
                  <Gamepad2 size={20} />

                  <div>
                    <h2>
                      Juegos principales
                    </h2>

                    <span>
                      Mercados de demostración
                    </span>
                  </div>
                </div>

                <div className="profile-games">
                  <article>
                    <span>🔥</span>

                    <div>
                      <strong>
                        Diablo II: Resurrected
                      </strong>

                      <small>
                        Mercado disponible
                      </small>
                    </div>
                  </article>

                  <article>
                    <span>🌀</span>

                    <div>
                      <strong>
                        Path of Exile 2
                      </strong>

                      <small>
                        Mercado disponible
                      </small>
                    </div>
                  </article>

                  <article>
                    <span>🛡️</span>

                    <div>
                      <strong>
                        World of Warcraft
                      </strong>

                      <small>
                        Mercado disponible
                      </small>
                    </div>
                  </article>

                  <article>
                    <span>🪙</span>

                    <div>
                      <strong>
                        Old School RuneScape
                      </strong>

                      <small>
                        Mercado disponible
                      </small>
                    </div>
                  </article>
                </div>
              </section>

              <section className="profile-panel">
                <div className="profile-side-heading">
                  <Trophy size={20} />

                  <div>
                    <h2>Distintivos</h2>

                    <span>
                      Progreso del marketplace
                    </span>
                  </div>
                </div>

                <div className="profile-badges">
                  <article>
                    <span className="gold">
                      <Crown size={19} />
                    </span>

                    <div>
                      <strong>
                        Nueva cuenta
                      </strong>

                      <small>
                        Perfil registrado
                      </small>
                    </div>
                  </article>

                  <article>
                    <span className="green">
                      <ShieldCheck size={19} />
                    </span>

                    <div>
                      <strong>
                        Correo confirmado
                      </strong>

                      <small>
                        {emailVerified
                          ? "Cuenta protegida"
                          : "Confirmación pendiente"}
                      </small>
                    </div>
                  </article>

                  <article>
                    <span className="purple">
                      <Clock3 size={19} />
                    </span>

                    <div>
                      <strong>
                        Actividad pendiente
                      </strong>

                      <small>
                        Completa tu primera operación
                      </small>
                    </div>
                  </article>
                </div>
              </section>
            </aside>
          </section>
        )}

        {activeTab ===
          "publicaciones" && (
          <section className="profile-tab-panel">
            <div className="profile-panel-heading">
              <div>
                <span>
                  Inventario de demostración
                </span>

                <h2>
                  Mis publicaciones
                </h2>
              </div>

              <Link href="/vender">
                Publicar objeto
              </Link>
            </div>

            <div className="profile-product-grid">
              {profileProducts.map(
                (product) => (
                  <article
                    key={product.id}
                    className="profile-product-card"
                  >
                    <div
                      className={`profile-product-art ${product.theme}`}
                    >
                      <ShoppingBag
                        size={60}
                        strokeWidth={1.2}
                      />

                      <span>
                        {product.rarity}
                      </span>
                    </div>

                    <div className="profile-product-content">
                      <small>
                        {product.game}
                      </small>

                      <h3>
                        {product.name}
                      </h3>

                      <strong>
                        {product.price}
                      </strong>

                      <div>
                        <Link
                          href={`/producto/${product.id}`}
                        >
                          Ver publicación
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            showMessage(
                              "La edición se conectará cuando creemos las publicaciones reales.",
                            )
                          }
                        >
                          Editar
                        </button>
                      </div>
                    </div>
                  </article>
                ),
              )}
            </div>
          </section>
        )}

        {activeTab === "actividad" && (
          <section className="profile-tab-panel">
            <div className="profile-panel-heading">
              <div>
                <span>
                  Historial de demostración
                </span>

                <h2>
                  Actividad reciente
                </h2>
              </div>
            </div>

            <div className="profile-full-activity">
              {recentActivity.map(
                (activity) => {
                  const ActivityIcon =
                    getActivityIcon(
                      activity.type,
                    );

                  return (
                    <article
                      key={activity.id}
                    >
                      <span
                        className={`profile-activity-icon ${activity.type}`}
                      >
                        <ActivityIcon
                          size={19}
                        />
                      </span>

                      <div>
                        <strong>
                          {activity.title}
                        </strong>

                        <p>
                          {
                            activity.description
                          }
                        </p>
                      </div>

                      <time>
                        {activity.date}
                      </time>
                    </article>
                  );
                },
              )}
            </div>
          </section>
        )}

        {activeTab === "seguridad" && (
          <section className="profile-security-layout">
            <section className="profile-tab-panel">
              <div className="profile-panel-heading">
                <div>
                  <span>
                    Protección de cuenta
                  </span>

                  <h2>Seguridad</h2>
                </div>
              </div>

              <div className="profile-security-list">
                <article>
                  <span
                    className={
                      emailVerified
                        ? "enabled"
                        : ""
                    }
                  >
                    <Mail size={20} />
                  </span>

                  <div>
                    <strong>
                      {emailVerified
                        ? "Correo verificado"
                        : "Correo pendiente"}
                    </strong>

                    <p>
                      {emailVerified
                        ? "Tu correo principal está confirmado."
                        : "Confirma tu correo para proteger la cuenta."}
                    </p>
                  </div>

                  <small>
                    {emailVerified
                      ? "Activo"
                      : "Pendiente"}
                  </small>
                </article>

                <article>
                  <span>
                    <LockKeyhole size={20} />
                  </span>

                  <div>
                    <strong>
                      Autenticación en dos pasos
                    </strong>

                    <p>
                      Añade protección adicional
                      al iniciar sesión.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      showMessage(
                        "La autenticación en dos pasos se conectará más adelante.",
                      )
                    }
                  >
                    Configurar
                  </button>
                </article>

                <article>
                  <span>
                    <ShieldCheck size={20} />
                  </span>

                  <div>
                    <strong>
                      Verificación de identidad
                    </strong>

                    <p>
                      Esta función se habilitará
                      antes del lanzamiento.
                    </p>
                  </div>

                  <small>Pendiente</small>
                </article>

                <article>
                  <span>
                    <Clock3 size={20} />
                  </span>

                  <div>
                    <strong>
                      Historial de sesiones
                    </strong>

                    <p>
                      Revisa dispositivos y
                      accesos recientes.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      showMessage(
                        "El historial de sesiones se añadirá próximamente.",
                      )
                    }
                  >
                    Revisar
                  </button>
                </article>

                <article>
                  <span>
                    <LogOut size={20} />
                  </span>

                  <div>
                    <strong>
                      Cerrar sesión
                    </strong>

                    <p>
                      Finaliza la sesión actual en
                      este navegador.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={handleSignOut}
                  >
                    {isSigningOut
                      ? "Cerrando..."
                      : "Cerrar"}
                  </button>
                </article>
              </div>
            </section>

            <aside className="profile-security-score">
              <ShieldCheck size={34} />

              <span>
                Nivel de seguridad
              </span>

              <strong>
                {securityScore}%
              </strong>

              <div>
                <span
                  style={{
                    width: `${securityScore}%`,
                  }}
                />
              </div>

              <p>
                Activa la autenticación en dos
                pasos para aumentar la seguridad
                de tu cuenta.
              </p>
            </aside>
          </section>
        )}
      </div>

      {isEditing && (
        <div
          className="profile-modal-backdrop"
          role="presentation"
          onMouseDown={closeEditModal}
        >
          <section
            className="profile-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-edit-title"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <button
              className="profile-modal-close"
              type="button"
              aria-label="Cerrar"
              disabled={isSaving}
              onClick={closeEditModal}
            >
              <X size={19} />
            </button>

            <div className="profile-modal-heading">
              <span>
                <Edit3 size={22} />
              </span>

              <div>
                <small>
                  Información personal
                </small>

                <h2 id="profile-edit-title">
                  Editar perfil
                </h2>
              </div>
            </div>

            <form
              className="profile-edit-form"
              onSubmit={saveProfile}
            >
              <label>
                <span>
                  Nombre de usuario *
                </span>

                <input
                  maxLength={30}
                  value={draftName}
                  disabled={isSaving}
                  onChange={(event) =>
                    setDraftName(
                      event.target.value,
                    )
                  }
                />
              </label>

              <label>
                <span>Descripción *</span>

                <textarea
                  rows={5}
                  maxLength={300}
                  value={draftDescription}
                  disabled={isSaving}
                  onChange={(event) =>
                    setDraftDescription(
                      event.target.value,
                    )
                  }
                />

                <small>
                  {draftDescription.length}
                  /300
                </small>
              </label>

              <div className="profile-form-grid">
                <label>
                  <span>Ubicación</span>

                  <input
                    maxLength={70}
                    value={draftLocation}
                    disabled={isSaving}
                    onChange={(event) =>
                      setDraftLocation(
                        event.target.value,
                      )
                    }
                  />
                </label>

                <label>
                  <span>Correo *</span>

                  <input
                    type="email"
                    value={draftEmail}
                    disabled={isSaving}
                    onChange={(event) =>
                      setDraftEmail(
                        event.target.value,
                      )
                    }
                  />
                </label>
              </div>

              <div className="profile-modal-actions">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={closeEditModal}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                >
                  <Save size={16} />

                  {isSaving
                    ? "Guardando..."
                    : "Guardar cambios"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {toast && (
        <div
          className="marketplace-toast"
          role="status"
          aria-live="polite"
        >
          <span>✓</span>
          <p>{toast}</p>
        </div>
      )}
    </main>
  );
}