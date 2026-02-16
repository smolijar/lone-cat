import { useCallback, useEffect, useState } from "react";
import type { Character, Item } from "@/char";
import { GameSystemId } from "@/systems";

interface RecentItem {
  id: string;
  item: Omit<Item, "id">;
  timestamp: number;
}

type RecentStore = Partial<Record<GameSystemId, RecentItem[]>>;

const STORAGE_KEY = "lone-cat-recent-items";

function loadStore(): RecentStore {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return {};
    return JSON.parse(stored) as RecentStore;
  } catch {
    return {};
  }
}

function saveStore(store: RecentStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function useRecentItems(systemId: GameSystemId) {
  const [store, setStore] = useState<RecentStore>(() => loadStore());

  useEffect(() => {
    saveStore(store);
  }, [store]);

  const addRecentItem = useCallback((item: Omit<Item, "id">) => {
    const entry: RecentItem = {
      id: crypto.randomUUID(),
      item,
      timestamp: Date.now(),
    };

    setStore(prev => {
      const existing = prev[systemId] ?? [];
      const next = [entry, ...existing].slice(0, 5);
      return {
        ...prev,
        [systemId]: next,
      };
    });
  }, [systemId]);

  const recentItems = store[systemId] ?? [];

  return {
    recentItems,
    addRecentItem,
  };
}
