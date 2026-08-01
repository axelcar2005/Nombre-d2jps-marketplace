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
  ArrowRight,
  AtSign,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type PasswordStrength = {
  score: number;
  label: string;
};

function getPasswordStrength(
  password: string,
): PasswordStrength {
  let score = 0;

  if (password.length >= 8) {
    score += 1;
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  }

  if (/[0-9]/.test(password)) {
    score += 1;
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    score += 1;
  }

  if (score <= 1) {
    return {
      score,
      label: "Débil",
    };
  }

  if (score <= 3) {
    return {
      score,
      label: "Media",
    };
  }

  return {
    score,
    label: "Segura",
  };
}

function getReadableAuthError(
  message: string,
) {
  const normalizedMessage =
    message.toLowerCase();

  if (
    normalizedMessage.includes(
      "user already registered",
    )
  ) {
    return "Ya existe una cuenta registrada con este correo.";
  }

  if (
    normalizedMessage.includes(
      "password should be at least",
    )
  ) {
    return "La contraseña no cumple con la longitud mínima.";
  }

  if (
    normalizedMessage.includes(
      "unable to validate email",
    ) ||
    normalizedMessage.includes(
      "invalid email",
    )
  ) {
    return "El correo electrónico no es válido.";
  }

  if (
    normalizedMessage.includes("rate limit") ||
    normalizedMessage.includes(
      "email rate limit",
    )
  ) {
    return "Se realizaron demasiados intentos. Espera unos minutos y vuelve a intentarlo.";
  }

  if (
    normalizedMessage.includes(
      "signup is disabled",
    )
  ) {
    return "El registro está desactivado en la configuración de Supabase.";
  }

  if (
    normalizedMessage.includes(
      "network request failed",
    ) ||
    normalizedMessage.includes(
      "failed to fetch",
    )
  ) {
    return "No fue posible conectar con Supabase. Revisa tu conexión y las variables de entorno.";
  }

  console.error(
    "Error de Supabase Auth:",
    message,
  );

  return "No fue posible crear la cuenta. Inténtalo nuevamente.";
}

export default function RegisterForm() {
  const router = useRouter();

  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [username, setUsername] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [acceptTerms, setAcceptTerms] =
    useState(false);

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    showConfirmation,
    setShowConfirmation,
  ] = useState(false);

  const [toast, setToast] =
    useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const passwordStrength = useMemo(
    () => getPasswordStrength(password),
    [password],
  );

  const passwordRequirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(
      password,
    ),
  };

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setToast("");
    }, 5000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const cleanUsername =
      username.trim();

    const cleanEmail =
      email.trim().toLowerCase();

    if (
      !cleanUsername ||
      !cleanEmail ||
      !password ||
      !confirmPassword
    ) {
      setToast(
        "Completa todos los campos obligatorios.",
      );
      return;
    }

    if (cleanUsername.length < 3) {
      setToast(
        "El nombre de usuario debe tener al menos 3 caracteres.",
      );
      return;
    }

    if (
      !/^[a-zA-Z0-9_-]+$/.test(
        cleanUsername,
      )
    ) {
      setToast(
        "El nombre de usuario solo puede contener letras, números, guiones y guiones bajos.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setToast(
        "Las contraseñas no coinciden.",
      );
      return;
    }

    if (passwordStrength.score < 3) {
      setToast(
        "Utiliza una contraseña más segura.",
      );
      return;
    }

    if (!acceptTerms) {
      setToast(
        "Debes aceptar los términos y la política de privacidad.",
      );
      return;
    }

    setIsSubmitting(true);
    setToast("");

    try {
      const {
        data,
        error,
      } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            username: cleanUsername,
            display_name: cleanUsername,
          },
        },
      });

      if (error) {
        setToast(
          getReadableAuthError(
            error.message,
          ),
        );
        return;
      }

      if (!data.user) {
        setToast(
          "Supabase no devolvió ningún usuario. Inténtalo nuevamente.",
        );
        return;
      }

      /*
       * Cuando Supabase protege la detección
       * de correos existentes, puede devolver
       * un usuario sin identidades.
       */
      if (
        data.user.identities &&
        data.user.identities.length === 0
      ) {
        setToast(
          "Ya existe una cuenta registrada con este correo.",
        );
        return;
      }

      setUsername("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setAcceptTerms(false);

      /*
       * Si la confirmación de correo está
       * desactivada, Supabase crea la sesión
       * inmediatamente.
       */
      if (data.session) {
        setToast(
          "Cuenta creada correctamente. Entrando a D2JPS...",
        );

        window.setTimeout(() => {
          router.replace("/");
          router.refresh();
        }, 1500);

        return;
      }

      /*
       * Si la confirmación está activada,
       * el usuario debe revisar su correo.
       */
      setToast(
        "Cuenta creada correctamente. Revisa tu correo y confirma tu dirección antes de iniciar sesión.",
      );

      window.setTimeout(() => {
        router.push(
          "/login?registro=exitoso",
        );
      }, 3500);
    } catch (error) {
      console.error(
        "Error inesperado durante el registro:",
        error,
      );

      setToast(
        "Ocurrió un error inesperado. Revisa tu conexión e inténtalo nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleRegister() {
    setToast(
      "Primero terminaremos el registro mediante correo. Después conectaremos Google.",
    );
  }

  return (
    <>
      <div className="auth-form-container register">
        <div className="auth-form-heading">
          <span className="auth-form-icon">
            <UserRound size={22} />
          </span>

          <div>
            <span>
              Únete al marketplace
            </span>

            <h2>Crea tu cuenta</h2>
          </div>
        </div>

        <p className="auth-form-description">
          Publica objetos, coordina entregas y
          construye tu reputación dentro de
          D2JPS.
        </p>

        <button
          className="auth-google-button"
          type="button"
          disabled={isSubmitting}
          onClick={handleGoogleRegister}
        >
          <span className="google-symbol">
            G
          </span>

          Registrarme con Google
        </button>

        <div className="auth-divider">
          <span />

          <small>
            o utiliza tus datos
          </small>

          <span />
        </div>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
          <div className="auth-form-grid">
            <label className="auth-field">
              <span>
                Nombre de usuario
              </span>

              <div>
                <AtSign size={18} />

                <input
                  maxLength={24}
                  autoComplete="username"
                  placeholder="Ejemplo: AxelCar"
                  value={username}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    setUsername(
                      event.target.value,
                    )
                  }
                />
              </div>
            </label>

            <label className="auth-field">
              <span>
                Correo electrónico
              </span>

              <div>
                <Mail size={18} />

                <input
                  type="email"
                  autoComplete="email"
                  placeholder="nombre@correo.com"
                  value={email}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    setEmail(
                      event.target.value,
                    )
                  }
                />
              </div>
            </label>
          </div>

          <label className="auth-field">
            <span>Contraseña</span>

            <div>
              <LockKeyhole size={18} />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                autoComplete="new-password"
                placeholder="Crea una contraseña segura"
                value={password}
                disabled={isSubmitting}
                onChange={(event) =>
                  setPassword(
                    event.target.value,
                  )
                }
              />

              <button
                type="button"
                disabled={isSubmitting}
                aria-label={
                  showPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                onClick={() =>
                  setShowPassword(
                    (current) =>
                      !current,
                  )
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </label>

          {password.length > 0 && (
            <div className="password-security">
              <div className="password-security-heading">
                <span>
                  Seguridad de la contraseña
                </span>

                <strong
                  className={`strength-${passwordStrength.score}`}
                >
                  {passwordStrength.label}
                </strong>
              </div>

              <div className="password-strength-bars">
                {[1, 2, 3, 4].map(
                  (level) => (
                    <span
                      className={
                        passwordStrength.score >=
                        level
                          ? "active"
                          : ""
                      }
                      key={level}
                    />
                  ),
                )}
              </div>

              <div className="password-requirements">
                <PasswordRequirement
                  complete={
                    passwordRequirements.length
                  }
                  text="8 caracteres"
                />

                <PasswordRequirement
                  complete={
                    passwordRequirements.uppercase
                  }
                  text="Una mayúscula"
                />

                <PasswordRequirement
                  complete={
                    passwordRequirements.number
                  }
                  text="Un número"
                />

                <PasswordRequirement
                  complete={
                    passwordRequirements.symbol
                  }
                  text="Un símbolo"
                />
              </div>
            </div>
          )}

          <label className="auth-field">
            <span>
              Confirmar contraseña
            </span>

            <div>
              <LockKeyhole size={18} />

              <input
                type={
                  showConfirmation
                    ? "text"
                    : "password"
                }
                autoComplete="new-password"
                placeholder="Repite tu contraseña"
                value={confirmPassword}
                disabled={isSubmitting}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value,
                  )
                }
              />

              <button
                type="button"
                disabled={isSubmitting}
                aria-label={
                  showConfirmation
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                onClick={() =>
                  setShowConfirmation(
                    (current) =>
                      !current,
                  )
                }
              >
                {showConfirmation ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {confirmPassword.length >
              0 && (
              <small
                className={
                  password ===
                  confirmPassword
                    ? "password-match valid"
                    : "password-match invalid"
                }
              >
                {password ===
                confirmPassword ? (
                  <>
                    <Check size={13} />
                    Las contraseñas coinciden
                  </>
                ) : (
                  <>
                    <X size={13} />
                    Las contraseñas no coinciden
                  </>
                )}
              </small>
            )}
          </label>

          <label className="auth-checkbox terms">
            <input
              type="checkbox"
              checked={acceptTerms}
              disabled={isSubmitting}
              onChange={(event) =>
                setAcceptTerms(
                  event.target.checked,
                )
              }
            />

            <span>
              Acepto los{" "}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  setToast(
                    "Los términos serán añadidos antes del lanzamiento.",
                  )
                }
              >
                términos y condiciones
              </button>{" "}
              y la{" "}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  setToast(
                    "La política de privacidad será añadida antes del lanzamiento.",
                  )
                }
              >
                política de privacidad
              </button>
              .
            </span>
          </label>

          <button
            className="auth-submit-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Creando cuenta..."
              : "Crear mi cuenta"}

            {!isSubmitting && (
              <ArrowRight size={18} />
            )}
          </button>
        </form>

        <div className="auth-security-note">
          <ShieldCheck size={18} />

          <p>
            La información de tu cuenta será
            almacenada de forma segura.
          </p>
        </div>

        <p className="auth-switch">
          ¿Ya tienes una cuenta?

          <Link href="/login">
            Iniciar sesión
          </Link>
        </p>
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
    </>
  );
}

type PasswordRequirementProps = {
  complete: boolean;
  text: string;
};

function PasswordRequirement({
  complete,
  text,
}: PasswordRequirementProps) {
  return (
    <span
      className={
        complete ? "complete" : ""
      }
    >
      {complete ? (
        <Check size={12} />
      ) : (
        <span className="requirement-dot" />
      )}

      {text}
    </span>
  );
}