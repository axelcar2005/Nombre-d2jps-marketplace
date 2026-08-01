"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  AuthError,
  User,
} from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";

function getUsername(user: User | null) {
  if (!user) {
    return "Usuario";
  }

  const metadata = user.user_metadata;

  return (
    metadata?.username ||
    metadata?.display_name ||
    user.email?.split("@")[0] ||
    "Usuario"
  );
}

function getInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return name
    .slice(0, 2)
    .toUpperCase();
}

export function useCurrentUser() {
  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [user, setUser] =
    useState<User | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      const {
        data,
        error,
      } = await supabase.auth.getUser();

      if (!isMounted) {
        return;
      }

      if (error) {
        console.error(
          "Error cargando el usuario:",
          error.message,
        );
      }

      setUser(data.user ?? null);
      setIsLoading(false);
    }

    loadUser();

    const {
      data: authListener,
    } =
      supabase.auth.onAuthStateChange(
        (_event, session) => {
          if (!isMounted) {
            return;
          }

          setUser(
            session?.user ?? null,
          );

          setIsLoading(false);
        },
      );

    return () => {
      isMounted = false;

      authListener.subscription.unsubscribe();
    };
  }, [supabase]);

  const username = getUsername(user);

  const email =
    user?.email ?? "";

  const initials =
    getInitials(username);

  async function signOut(): Promise<
    AuthError | null
  > {
    const { error } =
      await supabase.auth.signOut();

    if (!error) {
      setUser(null);
    }

    return error;
  }

  return {
    user,
    username,
    email,
    initials,
    isLoading,
    isAuthenticated: Boolean(user),
    signOut,
  };
}