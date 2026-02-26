import { useCallback, useEffect, useMemo, useState } from "react";
import type { Character } from "@/char";
import { GameSystemId } from "@/systems";
import { getDefaultLoneWolfCatalogue } from "@/systems/lone-wolf/default-catalogue";

type Item = Character["items"][number];

export interface CatalogueEntry {
  key: string;
  item: Omit<Item, "id">;
}

export interface CatalogueSuggestion extends CatalogueEntry {
  inUse: boolean;
  removable: boolean;
}

type CatalogueStore = Partial<Record<GameSystemId, CatalogueEntry[]>>;

const STORAGE_KEY = "lone-cat-item-catalogue";

function normalizeModifiers(modifiers: Item["modifiers"]) {
  if (!modifiers) return [];
  return [...modifiers]
    .map(mod => ({
      attribute: mod.attribute,
      value: mod.value,
      note: mod.note?.trim() || "",
    }))
    .sort((a, b) => {
      if (a.attribute !== b.attribute) return a.attribute.localeCompare(b.attribute);
      if (a.value !== b.value) return a.value - b.value;
      return a.note.localeCompare(b.note);
    });
}

function createItemKey(item: Omit<Item, "id">): string {
  const normalized = {
    name: item.name.trim(),
    type: item.type,
    weaponType: item.weaponType ?? "",
    wearableType: item.wearableType ?? "",
    note: item.note?.trim() || "",
    modifiers: normalizeModifiers(item.modifiers),
  };
  return JSON.stringify(normalized);
}

function loadStore(): CatalogueStore {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return {};
    return JSON.parse(stored) as CatalogueStore;
  } catch {
    return {};
  }
}

function saveStore(store: CatalogueStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function getInventoryItemKeys(character: Character): string[] {
  const inventoryIds = new Set([
    ...(character.inventory.weapons || []),
    ...(character.inventory.backpack || []),
    ...(character.inventory.special || []),
  ]);

  return character.items
    .filter(item => inventoryIds.has(item.id))
    .map(item => createItemKey({
      name: item.name,
      type: item.type,
      note: item.note,
      weaponType: item.weaponType,
      wearableType: item.wearableType,
      modifiers: item.modifiers,
    }));
}

function getDefaultEntries(systemId: GameSystemId, locale: "en" | "cs"): CatalogueEntry[] {
  if (systemId !== GameSystemId.LoneWolf) return [];

  return getDefaultLoneWolfCatalogue(locale).map(item => ({
    key: createItemKey(item),
    item,
  }));
}

export function useItemCatalogue(characters: Character[]) {
  const [store, setStore] = useState<CatalogueStore>(() => loadStore());

  useEffect(() => {
    saveStore(store);
  }, [store]);

  const inUseKeysBySystem = useMemo(() => {
    const map = new Map<GameSystemId, Set<string>>();

    characters.forEach(character => {
      const systemId = character.system;
      const keys = map.get(systemId) ?? new Set<string>();
      getInventoryItemKeys(character).forEach(key => keys.add(key));
      map.set(systemId, keys);
    });

    return map;
  }, [characters]);

  const getSuggestions = useCallback((systemId: GameSystemId, locale: "en" | "cs" = "en"): CatalogueSuggestion[] => {
    const userEntries = store[systemId] ?? [];
    const defaultEntries = getDefaultEntries(systemId, locale);
    const merged = new Map<string, CatalogueSuggestion>();

    for (const entry of defaultEntries) {
      merged.set(entry.key, {
        ...entry,
        inUse: false,
        removable: false,
      });
    }

    for (const entry of userEntries) {
      merged.set(entry.key, {
        ...entry,
        inUse: false,
        removable: true,
      });
    }

    const inUseKeys = inUseKeysBySystem.get(systemId) ?? new Set<string>();

    return Array.from(merged.values()).map(entry => ({
      ...entry,
      inUse: inUseKeys.has(entry.key),
    }));
  }, [store, inUseKeysBySystem]);

  const addItem = useCallback((systemId: GameSystemId, item: Omit<Item, "id">) => {
    if (!item.name.trim()) return;

    const key = createItemKey(item);
    const entry: CatalogueEntry = { key, item };

    setStore(prev => {
      const systemEntries = prev[systemId] ?? [];
      const existingIndex = systemEntries.findIndex(e => e.key === key);
      const updatedEntries = existingIndex >= 0
        ? systemEntries.map(e => (e.key === key ? entry : e))
        : [entry, ...systemEntries];

      return {
        ...prev,
        [systemId]: updatedEntries,
      };
    });
  }, []);

  const removeItem = useCallback((systemId: GameSystemId, key: string) => {
    const inUseKeys = inUseKeysBySystem.get(systemId) ?? new Set<string>();
    if (inUseKeys.has(key)) return;

    setStore(prev => {
      const systemEntries = prev[systemId] ?? [];
      return {
        ...prev,
        [systemId]: systemEntries.filter(entry => entry.key !== key),
      };
    });
  }, [inUseKeysBySystem]);

  const exportCatalogue = useCallback((systemId: GameSystemId) => {
    const entries = store[systemId] ?? [];
    return JSON.stringify(entries.map(entry => entry.item), null, 2);
  }, [store]);

  const importCatalogue = useCallback((systemId: GameSystemId, json: string) => {
    try {
      const parsed = JSON.parse(json);
      if (!Array.isArray(parsed)) return;

      const entries = parsed
        .filter(item => item && typeof item.name === "string" && typeof item.type === "string")
        .map(item => ({ key: createItemKey(item), item } as CatalogueEntry));

      setStore(prev => ({
        ...prev,
        [systemId]: entries,
      }));
    } catch {
      return;
    }
  }, []);

  return {
    getSuggestions,
    addItem,
    removeItem,
    exportCatalogue,
    importCatalogue,
  };
}
