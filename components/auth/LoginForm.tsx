"use client";

import Link from "next/link";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

function getReadableLoginError(
  message: string,
) {
  const normalizedMessage =
    message.toLowerCase();

  if (
    normalizedMessage.includes(
      "invalid login credentials",
    )
  ) {
    return "El correo o la contraseña son incorrectos.";
  }

  if (
    normalizedMessage.includes(
      "email not confirmed",
    )
  ) {
    return "Primero debes confirmar tu correo electrónico.";
  }

  if (
    normalizedMessage.includes(
      "user not found",
    )
  ) {
    return "No existe una cuenta registrada con este correo.";
  }

  if (
    normalizedMessage.includes(
      "too many requests",
    ) ||
    normalizedMessage.includes(
      "rate limit",
    )
  ) {
    return "Se realizaron demasiados intentos. Espera unos minutos y vuelve a intentarlo.";
  }

  if (
    normalizedMessage.includes(
      "failed to fetch",
    ) ||
    normalizedMessage.includes(
      "network request failed",
    )
  ) {
    return "No fue posible conectar con Supabase. Revisa tu conexión.";
  }

  console.error(
    "Error de Supabase Auth:",
    message,
  );

  return "No fue posible iniciar sesión. Inténtalo nuevamente.";
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [
    rememberEmail,
    setRememberEmail,
  ] = useState(true);

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [toast, setToast] =
    useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  useEffect(() => {
    const savedEmail =
      window.localStorage.getItem(
        "d2jps-login-email",
      );

    if (savedEmail) {
      setEmail(savedEmail);
      setRememberEmail(true);
    }

    if (
      searchParams.get("registro") ===
      "exitoso"
    ) {
      setToast(
        "Cuenta creada correctamente. Confirma tu correo y luego inicia sesión.",
      );
    }
  }, [searchParams]);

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

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setToast(
        "Completa el correo y la contraseña.",
      );
      return;
    }

    setIsSubmitting(true);
    setToast("");

    try {
      const {
        data,
        error,
      } =
        await supabase.auth.signInWithPassword(
          {
            email: cleanEmail,
            password,
          },
        );

      if (error) {
        setToast(
          getReadableLoginError(
            error.message,
          ),
        );
        return;
      }

      if (
        !data.user ||
        !data.session
      ) {
        setToast(
          "Supabase no pudo iniciar la sesión. Inténtalo nuevamente.",
        );
        return;
      }

      if (rememberEmail) {
        window.localStorage.setItem(
          "d2jps-login-email",
          cleanEmail,
        );
      } else {
        window.localStorage.removeItem(
          "d2jps-login-email",
        );
      }

      setToast(
        "Sesión iniciada correctamente. Entrando a D2JPS...",
      );

      window.setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 1000);
    } catch (error) {
      console.error(
        "Error inesperado al iniciar sesión:",
        error,
      );

      setToast(
        "Ocurrió un error inesperado. Revisa tu conexión e inténtalo nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleLogin() {
    setToast(
      "El acceso con Google será conectado más adelante.",
    );
  }

  return (
    <>
      <div className="auth-form-container">
        <div className="auth-form-heading">
          <span className="auth-form-icon">
            <KeyRound size={22} />
          </span>

          <div>
            <span>
              Bienvenido nuevamente
            </span>

            <h2>Inicia sesión</h2>
          </div>
        </div>

        <p className="auth-form-description">
          Accede a tus publicaciones,
          mensajes, transacciones y Wallet.
        </p>

        <button
          className="auth-google-button"
          type="button"
          disabled={isSubmitting}
          onClick={handleGoogleLogin}
        >
          <span className="google-symbol">
            G
          </span>

          Continuar con Google
        </button>

        <div className="auth-divider">
          <span />

          <small>
            o continúa con correo
          </small>

          <span />
        </div>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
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

          <label className="auth-field">
            <div className="auth-field-title">
              <span>Contraseña</span>

              <Link href="/recuperar-clave">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <div>
              <LockKeyhole size={18} />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                autoComplete="current-password"
                placeholder="Ingresa tu contraseña"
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

          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={rememberEmail}
              disabled={isSubmitting}
              onChange={(event) =>
                setRememberEmail(
                  event.target.checked,
                )
              }
            />

            <span>
              Recordar mi correo
            </span>
          </label>

          <button
            className="auth-submit-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Iniciando sesión..."
              : "Iniciar sesión"}

            {!isSubmitting && (
              <ArrowRight size={18} />
            )}
          </button>
        </form>

        <div className="auth-security-note">
          <ShieldCheck size={18} />

          <p>
            Tus credenciales están protegidas
            mediante Supabase Auth.
          </p>
        </div>

        <p className="auth-switch">
          ¿Todavía no tienes una cuenta?

          <Link href="/registro">
            Crear cuenta
          </Link>
        </p>

        <div className="auth-legal-links">
          <Link href="/soporte">
            Centro de ayuda
          </Link>

          <span>•</span>

          <button
            type="button"
            onClick={() =>
              setToast(
                "Los términos serán añadidos antes del lanzamiento.",
              )
            }
          >
            Términos
          </button>

          <span>•</span>

          <button
            type="button"
            onClick={() =>
              setToast(
                "La política de privacidad será añadida antes del lanzamiento.",
              )
            }
          >
            Privacidad
          </button>
        </div>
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