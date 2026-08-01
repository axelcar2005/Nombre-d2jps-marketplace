"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

const FAVORITES_STORAGE_KEY =
  "d2jps-favorite-products";

const FAVORITES_EVENT =
  "d2jps:favorites-changed";

function normalizeFavoriteIds(
  value: unknown,
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(
      value
        .map((item) => String(item))
        .filter(Boolean),
    ),
  );
}

function readFavorites(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedValue = window.localStorage.getItem(
      FAVORITES_STORAGE_KEY,
    );

    if (!storedValue) {
      return [];
    }

    return normalizeFavoriteIds(
      JSON.parse(storedValue),
    );
  } catch {
    return [];
  }
}

function saveFavorites(ids: string[]) {
  if (typeof window === "undefined") {
    return;
  }

  const normalizedIds =
    normalizeFavoriteIds(ids);

  window.localStorage.setItem(
    FAVORITES_STORAGE_KEY,
    JSON.stringify(normalizedIds),
  );

  window.dispatchEvent(
    new Event(FAVORITES_EVENT),
  );
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] =
    useState<string[]>([]);

  const [isReady, setIsReady] =
    useState(false);

  useEffect(() => {
    function synchronizeFavorites() {
      setFavoriteIds(readFavorites());
      setIsReady(true);
    }

    synchronizeFavorites();

    window.addEventListener(
      "storage",
      synchronizeFavorites,
    );

    window.addEventListener(
      FAVORITES_EVENT,
      synchronizeFavorites,
    );

    return () => {
      window.removeEventListener(
        "storage",
        synchronizeFavorites,
      );

      window.removeEventListener(
        FAVORITES_EVENT,
        synchronizeFavorites,
      );
    };
  }, []);

  const isFavorite = useCallback(
    (productId: string | number) => {
      return favoriteIds.includes(
        String(productId),
      );
    },
    [favoriteIds],
  );

  const toggleFavorite = useCallback(
    (productId: string | number) => {
      const normalizedId =
        String(productId);

      const currentFavorites =
        readFavorites();

      const alreadyExists =
        currentFavorites.includes(
          normalizedId,
        );

      const nextFavorites = alreadyExists
        ? currentFavorites.filter(
            (id) => id !== normalizedId,
          )
        : [
            ...currentFavorites,
            normalizedId,
          ];

      saveFavorites(nextFavorites);
      setFavoriteIds(nextFavorites);

      return !alreadyExists;
    },
    [],
  );

  const removeFavorite = useCallback(
    (productId: string | number) => {
      const normalizedId =
        String(productId);

      const nextFavorites =
        readFavorites().filter(
          (id) => id !== normalizedId,
        );

      saveFavorites(nextFavorites);
      setFavoriteIds(nextFavorites);
    },
    [],
  );

  const clearFavorites = useCallback(() => {
    saveFavorites([]);
    setFavoriteIds([]);
  }, []);

  return {
    favoriteIds,
    isReady,
    isFavorite,
    toggleFavorite,
    removeFavorite,
    clearFavorites,
  };
}