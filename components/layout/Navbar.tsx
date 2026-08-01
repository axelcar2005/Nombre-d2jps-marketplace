"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";

import { useRouter } from "next/navigation";

import {
  Bell,
  Gamepad2,
  LogOut,
  MessageCircle,
  Plus,
  Search,
  UserRound,
} from "lucide-react";

import { useCurrentUser } from "@/hooks/useCurrentUser";

type NavbarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onNavigate: (section: string) => void;
};

export default function Navbar({
  query,
  onQueryChange,
  onNavigate,
}: NavbarProps) {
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

  function handleNavigation(
    event: ReactMouseEvent<HTMLAnchorElement>,
    section: string,
  ) {
    event.preventDefault();
    onNavigate(section);
  }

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
    <header className="topbar">
      <a
        className="brand"
        href="#inicio"
        onClick={(event) =>
          handleNavigation(event, "inicio")
        }
      >
        <span className="brand-logo">
          <Gamepad2 size={22} />
        </span>

        <span>D2JPS</span>
      </a>

      <div className="search-box">
        <Search size={18} />

        <input
          aria-label="Buscar productos, juegos o vendedores"
          placeholder="Buscar objetos, juegos o vendedores..."
          value={query}
          onChange={(event) =>
            onQueryChange(event.target.value)
          }
        />

        {query.length > 0 && (
          <button
            className="clear-search-button"
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={() => onQueryChange("")}
          >
            ×
          </button>
        )}
      </div>

      <div className="top-actions home-top-actions">
        <button
          className="publish-shortcut"
          type="button"
          onClick={() => onNavigate("vender")}
        >
          <Plus size={17} />
          <span>Publicar</span>
        </button>

        <button
          className="icon-button home-notification-button"
          type="button"
          aria-label="Notificaciones"
          onClick={() =>
            onNavigate("notificaciones")
          }
        >
          <Bell size={19} />
        </button>

        <button
          className="icon-button notification"
          type="button"
          aria-label="Mensajes"
          onClick={() => onNavigate("mensajes")}
        >
          <MessageCircle size={19} />
          <span>3</span>
        </button>

        <div
          className="profile-account-wrapper"
          ref={profileMenuRef}
        >
          <button
            className={`profile ${
              isProfileMenuOpen
                ? "is-open"
                : ""
            }`}
            type="button"
            aria-haspopup="menu"
            aria-expanded={isProfileMenuOpen}
            onClick={handleProfileButton}
          >
            <div className="avatar">
              {isLoading ? "..." : initials}
            </div>

            <div>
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
            </div>
          </button>

          {user && isProfileMenuOpen && (
            <div
              className="account-dropdown"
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
      </div>
    </header>
  );
}