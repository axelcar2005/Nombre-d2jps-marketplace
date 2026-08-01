"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Crown,
  Gem,
  ImagePlus,
  Info,
  Monitor,
  Package,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sword,
  Upload,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";

import PlatformHeader from "@/components/layout/PlatformHeader";
import Button from "@/components/ui/Button";

import { useCurrentUser } from "@/hooks/useCurrentUser";
import { createClient } from "@/lib/supabase/client";

import {
  games,
  type ItemIconName,
  type ItemTheme,
} from "@/data/mockData";

type SellFormState = {
  game: string;
  title: string;
  category: ItemIconName;
  rarity: string;
  price: string;
  description: string;
  delivery: string;
  platform: string;
  stock: string;
};

type CategoryOption = {
  value: ItemIconName;
  label: string;
  icon: LucideIcon;
  theme: ItemTheme;
};

const categoryOptions: CategoryOption[] = [
  {
    value: "sword",
    label: "Arma",
    icon: Sword,
    theme: "item-fire",
  },
  {
    value: "shield",
    label: "Armadura",
    icon: Shield,
    theme: "item-void",
  },
  {
    value: "gem",
    label: "Moneda o recurso",
    icon: Gem,
    theme: "item-arcane",
  },
  {
    value: "crown",
    label: "Montura o coleccionable",
    icon: Crown,
    theme: "item-nature",
  },
];

const rarityOptions = [
  "Común",
  "Raro",
  "Épico",
  "Único",
  "Legendario",
  "Reliquia",
];

const deliveryOptions = [
  "Entrega inmediata",
  "Entrega aproximada: 5 min",
  "Entrega aproximada: 10 min",
  "Entrega aproximada: 15 min",
  "Entrega aproximada: 30 min",
  "Entrega coordinada",
];

const platformOptions = [
  "PC",
  "PlayStation",
  "Xbox",
  "Nintendo Switch",
  "Multiplataforma",
];

const safeGames = Array.isArray(games)
  ? games
  : [];

function createInitialForm(): SellFormState {
  return {
    game: safeGames[0]?.name ?? "",
    title: "",
    category: "sword",
    rarity: "Legendario",
    price: "",
    description: "",
    delivery: "Entrega aproximada: 5 min",
    platform: "PC",
    stock: "1",
  };
}
function getReadablePublishError(
  message: string,
) {
  const normalizedMessage =
    message.toLowerCase();

  if (
    normalizedMessage.includes(
      "row-level security",
    )
  ) {
    return "Supabase bloqueó la publicación. Verifica que tu sesión siga activa.";
  }

  if (
    normalizedMessage.includes(
      "duplicate",
    )
  ) {
    return "Esta publicación ya existe.";
  }

  if (
    normalizedMessage.includes(
      "violates check constraint",
    )
  ) {
    return "Uno de los datos no cumple las condiciones de la publicación.";
  }

  if (
    normalizedMessage.includes(
      "failed to fetch",
    ) ||
    normalizedMessage.includes(
      "network",
    )
  ) {
    return "No fue posible conectar con Supabase. Revisa tu conexión.";
  }

  console.error(
    "Error publicando producto:",
    message,
  );

  return "No fue posible publicar el producto. Inténtalo nuevamente.";
}

export default function SellPageClient() {
  const router = useRouter();
  const supabase = useMemo(
  () => createClient(),
  [],
);

const [
  isPublishing,
  setIsPublishing,
] = useState(false);

  const {
    user,
    username,
    email,
    initials,
    isLoading,
  } = useCurrentUser();

  const [form, setForm] =
    useState<SellFormState>(
      createInitialForm,
    );

  const [imagePreview, setImagePreview] =
    useState("");

  const [imageName, setImageName] =
    useState("");

  const [toast, setToast] =
    useState("");

  const [
    isPublished,
    setIsPublished,
  ] = useState(false);

  const isEmailVerified = Boolean(
    user?.email_confirmed_at,
  );

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      router.replace("/login");
    }
  }, [
    isLoading,
    router,
    user,
  ]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setToast("");
    }, 3200);

    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  const selectedCategory =
    categoryOptions.find(
      (option) =>
        option.value === form.category,
    ) ?? categoryOptions[0];

  const PreviewIcon =
    selectedCategory.icon;

  const formattedPrice =
    useMemo(() => {
      const numericPrice =
        Number(form.price);

      if (
        form.price.trim() === "" ||
        !Number.isFinite(numericPrice)
      ) {
        return "$0.00";
      }

      return `$${numericPrice.toFixed(
        2,
      )}`;
    }, [form.price]);

  const completion = useMemo(() => {
    const requirements = [
      form.game.trim().length > 0,
      form.title.trim().length >= 3,
      Number(form.price) > 0,
      form.description.trim().length >=
        20,
      form.delivery.trim().length > 0,
    ];

    const completed =
      requirements.filter(
        Boolean,
      ).length;

    return Math.round(
      (completed /
        requirements.length) *
        100,
    );
  }, [form]);

  function updateField<
    Key extends keyof SellFormState,
  >(
    key: Key,
    value: SellFormState[Key],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setIsPublished(false);
  }

  function showMessage(
    message: string,
  ) {
    setToast(message);
  }

  function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !file.type.startsWith("image/")
    ) {
      showMessage(
        "Selecciona un archivo de imagen válido.",
      );

      event.target.value = "";
      return;
    }

    if (
      file.size >
      4 * 1024 * 1024
    ) {
      showMessage(
        "La imagen no puede superar los 4 MB.",
      );

      event.target.value = "";
      return;
    }

    const reader =
      new FileReader();

    reader.onload = () => {
      if (
        typeof reader.result ===
        "string"
      ) {
        setImagePreview(
          reader.result,
        );

        setImageName(file.name);
      }
    };

    reader.onerror = () => {
      showMessage(
        "No se pudo procesar la imagen seleccionada.",
      );
    };

    reader.readAsDataURL(file);
  }

  function removeImage() {
    setImagePreview("");
    setImageName("");
  }

  function resetForm() {
    setForm(createInitialForm());
    setImagePreview("");
    setImageName("");
    setIsPublished(false);

    showMessage(
      "Formulario restablecido.",
    );
  }

  async function handleSubmit(
  event: FormEvent<HTMLFormElement>,
) {
  event.preventDefault();

  if (isPublishing) {
    return;
  }

  if (!user) {
    showMessage(
      "Debes iniciar sesión para publicar un producto.",
    );

    router.push("/login");
    return;
  }

  const cleanGame =
    form.game.trim();

  const cleanTitle =
    form.title.trim();

  const cleanDescription =
    form.description.trim();

  const numericPrice =
    Number(form.price);

  const numericStock =
    Number(form.stock);

  if (!cleanGame) {
    showMessage(
      "Selecciona un juego.",
    );
    return;
  }

  if (cleanTitle.length < 3) {
    showMessage(
      "Escribe un nombre de al menos 3 caracteres.",
    );
    return;
  }

  if (
    !Number.isFinite(numericPrice) ||
    numericPrice <= 0
  ) {
    showMessage(
      "Introduce un precio mayor que cero.",
    );
    return;
  }

  if (
    !Number.isInteger(numericStock) ||
    numericStock < 1
  ) {
    showMessage(
      "La cantidad disponible debe ser de al menos una unidad.",
    );
    return;
  }

  if (
    cleanDescription.length < 20
  ) {
    showMessage(
      "La descripción debe tener al menos 20 caracteres.",
    );
    return;
  }

  setIsPublishing(true);
  setIsPublished(false);
  setToast("");

  try {
    const {
      data,
      error,
    } = await supabase
      .from("products")
      .insert({
        user_id: user.id,
        seller_name:
          username ||
          user.email?.split("@")[0] ||
          "Usuario",
        game: cleanGame,
        title: cleanTitle,
        category: form.category,
        rarity: form.rarity,
        price: numericPrice,
        description:
          cleanDescription,
        delivery: form.delivery,
        platform: form.platform,
        stock: numericStock,
        status: "published",
      })
      .select("id")
      .single();

    if (error) {
  console.error("ERROR COMPLETO DE SUPABASE:", {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  });

  showMessage(
    `${error.code ?? "ERROR"}: ${error.message}`,
  );

  return;
}

    if (!data?.id) {
      showMessage(
        "La publicación fue enviada, pero Supabase no devolvió su identificador.",
      );
      return;
    }

    setIsPublished(true);

    if (imagePreview) {
      showMessage(
        "Publicación guardada correctamente. La imagen todavía es una vista previa local.",
      );
    } else {
      showMessage(
        "Publicación guardada correctamente en Supabase.",
      );
    }
  } catch (error) {
    console.error(
      "Error inesperado publicando producto:",
      error,
    );

    showMessage(
      "Ocurrió un error inesperado al publicar el producto.",
    );
  } finally {
    setIsPublishing(false);
  }
}

  if (isLoading) {
    return (
      <main className="sell-page">
        <PlatformHeader active="vender" />

        <div className="sell-container">
          <section className="sell-form-card">
            <div className="sell-form-card-heading">
              <span>
                <UserRound size={18} />
              </span>

              <div>
                <h2>
                  Cargando tu cuenta...
                </h2>

                <p>
                  Estamos comprobando tu
                  sesión antes de abrir el
                  formulario.
                </p>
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
    <main className="sell-page">
      <PlatformHeader active="vender" />

      <div className="sell-container">
        <div className="sell-breadcrumb">
          <Link href="/mercado">
            <ArrowLeft size={15} />
            Volver al mercado
          </Link>

          <span>/</span>

          <strong>
            Publicar un objeto
          </strong>
        </div>

        <section className="sell-hero">
          <div className="sell-hero-grid" />
          <div className="sell-hero-glow" />

          <div>
            <span className="sell-eyebrow">
              <ShoppingBag size={15} />
              Nueva publicación
            </span>

            <h1>
              Convierte tus objetos en una
              oportunidad.
            </h1>

            <p>
              Completa la información de tu
              producto, revisa la vista previa
              y publica tu oferta dentro del
              marketplace.
            </p>
          </div>

          <div className="sell-progress-card">
            <div className="sell-progress-heading">
              <span>
                Progreso de la publicación
              </span>

              <strong>
                {completion}%
              </strong>
            </div>

            <div className="sell-progress-track">
              <span
                style={{
                  width: `${completion}%`,
                }}
              />
            </div>

            <p>
              Completa los campos principales
              para poder publicar la oferta.
            </p>
          </div>
        </section>

        <section className="sell-layout">
          <form
            className="sell-form"
            onSubmit={handleSubmit}
          >
            <section className="sell-form-card">
              <div className="sell-form-card-heading">
                <span>1</span>

                <div>
                  <h2>
                    Información del producto
                  </h2>

                  <p>
                    Indica el juego, el tipo de
                    objeto y el nombre de la
                    publicación.
                  </p>
                </div>
              </div>

              <div className="sell-fields-grid">
                <div className="sell-field">
                  <label htmlFor="sell-game">
                    Juego
                    <span>*</span>
                  </label>

                  <div className="sell-select">
                    <select
                      id="sell-game"
                      value={form.game}
                      onChange={(event) =>
                        updateField(
                          "game",
                          event.target.value,
                        )
                      }
                    >
                      {safeGames.map(
                        (game) => (
                          <option
                            key={game.id}
                            value={
                              game.name
                            }
                          >
                            {game.name}
                          </option>
                        ),
                      )}
                    </select>

                    <ChevronDown
                      size={15}
                    />
                  </div>
                </div>

                <div className="sell-field">
                  <label htmlFor="sell-rarity">
                    Rareza
                  </label>

                  <div className="sell-select">
                    <select
                      id="sell-rarity"
                      value={form.rarity}
                      onChange={(event) =>
                        updateField(
                          "rarity",
                          event.target.value,
                        )
                      }
                    >
                      {rarityOptions.map(
                        (rarity) => (
                          <option
                            key={rarity}
                            value={rarity}
                          >
                            {rarity}
                          </option>
                        ),
                      )}
                    </select>

                    <ChevronDown
                      size={15}
                    />
                  </div>
                </div>

                <div className="sell-field sell-field-full">
                  <label htmlFor="sell-title">
                    Nombre del producto
                    <span>*</span>
                  </label>

                  <input
                    id="sell-title"
                    value={form.title}
                    maxLength={70}
                    placeholder="Ejemplo: Grief Phase Blade"
                    onChange={(event) =>
                      updateField(
                        "title",
                        event.target.value,
                      )
                    }
                  />

                  <small>
                    {form.title.length}/70
                    caracteres
                  </small>
                </div>
              </div>

              <div className="sell-category-section">
                <span className="sell-category-label">
                  Tipo de producto
                </span>

                <div className="sell-category-options">
                  {categoryOptions.map(
                    (option) => {
                      const CategoryIcon =
                        option.icon;

                      return (
                        <button
                          className={
                            form.category ===
                            option.value
                              ? "active"
                              : ""
                          }
                          key={
                            option.value
                          }
                          type="button"
                          onClick={() =>
                            updateField(
                              "category",
                              option.value,
                            )
                          }
                        >
                          <CategoryIcon
                            size={22}
                          />

                          <span>
                            {option.label}
                          </span>

                          {form.category ===
                            option.value && (
                            <Check
                              size={15}
                            />
                          )}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            </section>

            <section className="sell-form-card">
              <div className="sell-form-card-heading">
                <span>2</span>

                <div>
                  <h2>
                    Precio y disponibilidad
                  </h2>

                  <p>
                    Define el precio, la
                    cantidad y la plataforma
                    de entrega.
                  </p>
                </div>
              </div>

              <div className="sell-fields-grid sell-fields-three">
                <div className="sell-field">
                  <label htmlFor="sell-price">
                    Precio en USD
                    <span>*</span>
                  </label>

                  <div className="sell-price-input">
                    <span>$</span>

                    <input
                      id="sell-price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      placeholder="0.00"
                      onChange={(event) =>
                        updateField(
                          "price",
                          event.target.value,
                        )
                      }
                    />
                  </div>
                </div>

                <div className="sell-field">
                  <label htmlFor="sell-stock">
                    Cantidad disponible
                  </label>

                  <input
                    id="sell-stock"
                    type="number"
                    min="1"
                    max="999"
                    value={form.stock}
                    onChange={(event) =>
                      updateField(
                        "stock",
                        event.target.value,
                      )
                    }
                  />
                </div>

                <div className="sell-field">
                  <label htmlFor="sell-platform">
                    Plataforma
                  </label>

                  <div className="sell-select">
                    <select
                      id="sell-platform"
                      value={
                        form.platform
                      }
                      onChange={(event) =>
                        updateField(
                          "platform",
                          event.target.value,
                        )
                      }
                    >
                      {platformOptions.map(
                        (platform) => (
                          <option
                            key={platform}
                            value={
                              platform
                            }
                          >
                            {platform}
                          </option>
                        ),
                      )}
                    </select>

                    <ChevronDown
                      size={15}
                    />
                  </div>
                </div>
              </div>

              <div className="sell-field">
                <label htmlFor="sell-delivery">
                  Tiempo de entrega
                  <span>*</span>
                </label>

                <div className="sell-select">
                  <select
                    id="sell-delivery"
                    value={form.delivery}
                    onChange={(event) =>
                      updateField(
                        "delivery",
                        event.target.value,
                      )
                    }
                  >
                    {deliveryOptions.map(
                      (delivery) => (
                        <option
                          key={delivery}
                          value={delivery}
                        >
                          {delivery}
                        </option>
                      ),
                    )}
                  </select>

                  <ChevronDown
                    size={15}
                  />
                </div>
              </div>
            </section>

            <section className="sell-form-card">
              <div className="sell-form-card-heading">
                <span>3</span>

                <div>
                  <h2>
                    Descripción e imagen
                  </h2>

                  <p>
                    Explica claramente qué
                    recibirá el comprador y
                    cómo se realizará la
                    entrega.
                  </p>
                </div>
              </div>

              <div className="sell-field">
                <label htmlFor="sell-description">
                  Descripción
                  <span>*</span>
                </label>

                <textarea
                  id="sell-description"
                  rows={7}
                  maxLength={700}
                  value={
                    form.description
                  }
                  placeholder="Describe el objeto, sus características, condiciones y forma de entrega..."
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value,
                    )
                  }
                />

                <div className="sell-textarea-footer">
                  <span>
                    Mínimo recomendado: 20
                    caracteres
                  </span>

                  <strong>
                    {
                      form.description
                        .length
                    }
                    /700
                  </strong>
                </div>
              </div>

              <div className="sell-image-section">
                <span className="sell-category-label">
                  Imagen del producto
                </span>

                {!imagePreview ? (
                  <label
                    className="sell-image-uploader"
                    htmlFor="sell-image"
                  >
                    <input
                      id="sell-image"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={
                        handleImageChange
                      }
                    />

                    <span>
                      <ImagePlus
                        size={27}
                      />
                    </span>

                    <strong>
                      Selecciona una captura
                      del producto
                    </strong>

                    <p>
                      PNG, JPG o WEBP. Máximo
                      4 MB.
                    </p>

                    <small>
                      <Upload size={14} />
                      Elegir imagen
                    </small>
                  </label>
                ) : (
                  <div className="sell-uploaded-image">
                    <img
                      src={imagePreview}
                      alt="Vista previa de la imagen seleccionada"
                    />

                    <div>
                      <strong>
                        {imageName}
                      </strong>

                      <span>
                        La imagen solo se
                        utiliza como
                        demostración local.
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-label="Eliminar imagen"
                      onClick={
                        removeImage
                      }
                    >
                      <X size={17} />
                    </button>
                  </div>
                )}
              </div>
            </section>

            <section className="sell-security-notice">
              <ShieldCheck size={23} />

              <div>
                <strong>
                  Publicación protegida y
                  moderada
                </strong>

                <p>
                  En la versión real, los
                  productos podrán pasar por
                  revisión y los pagos se
                  mantendrán protegidos
                  durante la entrega.
                </p>
              </div>
            </section>

            <div className="sell-form-actions">
              <button
  className="sell-reset-button"
  type="button"
  disabled={isPublishing}
  onClick={resetForm}
>
                Restablecer
              </button>

              <Button
  type="submit"
  disabled={isPublishing}
>
  <ShoppingBag size={17} />

  {isPublishing
    ? "Publicando..."
    : isPublished
      ? "Publicación creada"
      : "Publicar objeto"}
</Button>
            </div>
          </form>

          <aside className="sell-preview-column">
            <section className="sell-preview-panel">
              <div className="sell-preview-heading">
                <div>
                  <Sparkles
                    size={17}
                  />

                  <h2>
                    Vista previa
                  </h2>
                </div>

                <span>
                  Actualización en vivo
                </span>
              </div>

              <article className="sell-product-preview">
                <div
                  className={`sell-preview-art ${selectedCategory.theme}`}
                  style={
                    imagePreview
                      ? {
                          backgroundImage: `
                            linear-gradient(
                              180deg,
                              rgba(5, 6, 9, 0.12),
                              rgba(7, 9, 13, 0.92)
                            ),
                            url("${imagePreview}")
                          `,
                        }
                      : undefined
                  }
                >
                  {!imagePreview && (
                    <>
                      <div className="sell-preview-glow" />

                      <PreviewIcon
                        className="sell-preview-icon"
                        strokeWidth={
                          1.2
                        }
                      />
                    </>
                  )}

                  <span className="sell-preview-rarity">
                    {form.rarity}
                  </span>
                </div>

                <div className="sell-preview-content">
                  <small>
                    {form.game ||
                      "Selecciona un juego"}
                  </small>

                  <h3>
                    {form.title.trim() ||
                      "Nombre del producto"}
                  </h3>

                  <p>
                    {form.delivery ||
                      "Tiempo de entrega"}
                  </p>

                  <div className="sell-preview-price">
                    <strong>
                      {formattedPrice}
                    </strong>

                    <span>
                      {form.stock || "1"}{" "}
                      disponible
                    </span>
                  </div>

                  <div className="sell-preview-seller">
                    <div>
                      {initials}
                    </div>

                    <span>
                      <small>
                        Vendido por
                      </small>

                      <strong>
                        {username}
                      </strong>
                    </span>

                    {isEmailVerified && (
                      <BadgeCheck
                        size={15}
                      />
                    )}
                  </div>
                </div>
              </article>

              <div className="sell-preview-details">
                <article>
                  <Monitor size={17} />

                  <span>
                    <small>
                      Plataforma
                    </small>

                    <strong>
                      {form.platform}
                    </strong>
                  </span>
                </article>

                <article>
                  <Clock3 size={17} />

                  <span>
                    <small>
                      Entrega
                    </small>

                    <strong>
                      {form.delivery}
                    </strong>
                  </span>
                </article>

                <article>
                  <Package size={17} />

                  <span>
                    <small>
                      Disponibilidad
                    </small>

                    <strong>
                      {form.stock || "1"}{" "}
                      unidad
                    </strong>
                  </span>
                </article>
              </div>
            </section>

            <section className="sell-tips-panel">
              <div>
                <Info size={18} />

                <h2>
                  Consejos para vender
                </h2>
              </div>

              <ul>
                <li>
                  <CheckCircle2
                    size={15}
                  />
                  Usa un nombre fácil de
                  identificar.
                </li>

                <li>
                  <CheckCircle2
                    size={15}
                  />
                  Describe exactamente qué
                  recibirá el comprador.
                </li>

                <li>
                  <CheckCircle2
                    size={15}
                  />
                  Publica un precio
                  competitivo.
                </li>

                <li>
                  <CheckCircle2
                    size={15}
                  />
                  No compartas datos
                  personales.
                </li>
              </ul>
            </section>

            <section className="sell-verification-panel">
              <UserRound size={21} />

              <div>
                <strong>
                  {isEmailVerified
                    ? "Vendedor autenticado"
                    : "Confirmación pendiente"}
                </strong>

                <span>
                  {isEmailVerified
                    ? `${username} · ${email}`
                    : "Confirma tu correo para completar la verificación básica."}
                </span>
              </div>
            </section>
          </aside>
        </section>
      </div>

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