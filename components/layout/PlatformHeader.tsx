"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Gamepad2,
  LogOut,
  UserRound,
} from "lucide-react";

import { useCurrentUser } from "@/hooks/useCurrentUser";

type ActiveSection =
  | "inicio"
  | "mercado"
  | "vender"
  | "transacciones"
  | "juegos"
  | "wallet"
  | "favoritos"
  | "mensajes"
  | "reputacion"
  | "soporte"
  | "perfil";

type PlatformHeaderProps = {
  active: ActiveSection;
  onSupport?: () => void;
  onProfile?: () => void;
};

const navigationItems: {
  label: string;
  href: string;
  section: ActiveSection;
}[] = [
  {
    label: "Inicio",
    href: "/",
    section: "inicio",
  },
  {
    label: "Mercado",
    href: "/mercado",
    section: "mercado",
  },
  {
    label: "Vender",
    href: "/vender",
    section: "vender",
  },
  {
    label: "Transacciones",
    href: "/transacciones",
    section: "transacciones",
  },
  {
    label: "Juegos",
    href: "/juegos",
    section: "juegos",
  },
  {
    label: "Wallet",
    href: "/wallet",
    section: "wallet",
  },
  {
    label: "Soporte",
    href: "/soporte",
    section: "soporte",
  },
];

export default function PlatformHeader({
  active,
  onProfile,
}: PlatformHeaderProps) {
  const router = useRouter();

  const profileMenuRef =
    useRef<HTMLDivElement | null>(null);

  const {
    user,
    username,
    email,
    initials,
    isLoading,
    signOut,
  } = useCurrentUser();

  const [
    isProfileMenuOpen,
    setIsProfileMenuOpen,
  ] = useState(false);

  const [
    isSigningOut,
    setIsSigningOut,
  ] = useState(false);

  useEffect(() => {
    function handleOutsideClick(
      event: globalThis.MouseEvent,
    ) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsProfileMenuOpen(false);
      }
    }

    function handleEscape(
      event: KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        setIsProfileMenuOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );

      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, []);

  function handleProfileButton() {
    if (isLoading) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    setIsProfileMenuOpen(
      (current) => !current,
    );
  }

  function handleOpenProfile() {
  setIsProfileMenuOpen(false);
  router.push("/perfil");
}

  async function handleSignOut() {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);

    const error = await signOut();

    if (error) {
      console.error(
        "Error cerrando sesión:",
        error.message,
      );

      setIsSigningOut(false);
      return;
    }

    setIsProfileMenuOpen(false);

    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="platform-header">
      <Link
        className="platform-header-brand"
        href="/"
        aria-label="Volver al inicio"
      >
        <span>
          <Gamepad2 size={21} />
        </span>

        <strong>D2JPS</strong>
      </Link>

      <nav className="platform-header-navigation">
        {navigationItems.map((item) => {
          const isActive =
            active === item.section;

          return (
            <Link
              className={
                isActive
                  ? "active"
                  : undefined
              }
              href={item.href}
              key={item.section}
              aria-current={
                isActive
                  ? "page"
                  : undefined
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div
        className="platform-account-wrapper"
        ref={profileMenuRef}
      >
        <button
          className={`platform-header-profile ${
            isProfileMenuOpen
              ? "is-open"
              : ""
          }`}
          type="button"
          aria-haspopup="menu"
          aria-expanded={isProfileMenuOpen}
          onClick={handleProfileButton}
        >
          <span className="avatar">
            {isLoading ? "..." : initials}
          </span>

          <span>
            <strong>
              {isLoading
                ? "Cargando..."
                : username}
            </strong>

            <small>
              {isLoading
                ? "Comprobando sesión"
                : user
                  ? email
                  : "Iniciar sesión"}
            </small>
          </span>
        </button>

        {user && isProfileMenuOpen && (
          <div
            className="account-dropdown platform-account-dropdown"
            role="menu"
          >
            <div className="account-dropdown-header">
              <span className="avatar account-dropdown-avatar">
                {initials}
              </span>

              <div className="account-dropdown-user">
                <strong>{username}</strong>
                <small>{email}</small>
              </div>
            </div>

            <div className="account-dropdown-divider" />

            <button
              className="account-dropdown-action"
              type="button"
              role="menuitem"
              onClick={handleOpenProfile}
            >
              <UserRound size={17} />
              <span>Ver perfil</span>
            </button>

            <button
              className="account-dropdown-action danger"
              type="button"
              role="menuitem"
              disabled={isSigningOut}
              onClick={handleSignOut}
            >
              <LogOut size={17} />

              <span>
                {isSigningOut
                  ? "Cerrando sesión..."
                  : "Cerrar sesión"}
              </span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}