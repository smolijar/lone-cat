import { useCallback, useEffect, useState } from "react";
import { CharacterSchema } from "@/char";
import type { Character, Book } from "@/char";
import { GameSystemId } from "@/systems";
import * as z from "zod";

const STORAGE_KEY = "lone-cat-characters";

const CharactersSchema = z.array(CharacterSchema);

/**
 * Migrate legacy characters to new schema
 * - Add system field (default to "lw")
 * - Convert book from {series, vol} to {id, name, vol}
 * - Add skills array (default to [])
 */
function migrateCharacter(char: any): Character {
  if (!char.system) {
    char.system = GameSystemId.LoneWolf;
  }
  
  if (char.book && "series" in char.book && !("id" in char.book)) {
    const oldBook = char.book as { series: string; vol: number };
    const bookId = `${oldBook.series}${String(oldBook.vol).padStart(2, '0')}`;
    char.book = {
      id: bookId,
      name: `Book ${oldBook.vol}`,
      vol: oldBook.vol,
    } as Book;
  }
  
  if (!char.skills) {
    char.skills = [];
  }

  if (!char.skillDetails || typeof char.skillDetails !== "object") {
    char.skillDetails = {};
  }

  const maxLevel = Math.max(0, (char.book?.vol ?? 1) - 1);
  if (typeof char.level !== "number" || Number.isNaN(char.level)) {
    char.level = maxLevel;
  }
  char.level = Math.max(0, Math.min(maxLevel, Math.floor(char.level)));
  
  if (!char.inventory || typeof char.inventory !== "object") {
    char.inventory = {
      weapons: [],
      special: [],
      backpack: [],
    };
  }

  if (!char.pinnedItems) {
    char.pinnedItems = [];
  }

  if (!Array.isArray(char.snapshots)) {
    char.snapshots = [];
  }

  if (!Array.isArray(char.deathLog)) {
    char.deathLog = [];
  }
  
  return char;
}

function loadCharacters(): Character[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    
    // Migrate each character
    const migrated = parsed.map(migrateCharacter);
    
    // Validate with schema
    return CharactersSchema.parse(migrated);
  } catch (error) {
    console.error("Error loading characters:", error);
    return [];
  }
}

function saveCharacters(characters: Character[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
}

export function useCharacterStorage() {
  const [characters, setCharacters] = useState<Character[]>(loadCharacters);

  useEffect(() => {
    saveCharacters(characters);
  }, [characters]);

  const addCharacter = useCallback((character: Character) => {
    setCharacters(prev => [...prev, character]);
  }, []);

  const updateCharacter = useCallback((id: string, updates: Partial<Character>) => {
    setCharacters(prev => prev.map(c => (c.id === id ? { ...c, ...updates } : c)));
  }, []);

  const deleteCharacter = useCallback((id: string) => {
    setCharacters(prev => prev.filter(c => c.id !== id));
  }, []);

  const cloneCharacter = useCallback((id: string) => {
    setCharacters(prev => {
      const original = prev.find(c => c.id === id);
      if (!original) return prev;
      const clonedState = structuredClone(original);
      const clone: Character = {
        ...clonedState,
        id: crypto.randomUUID(),
        name: `${original.name} (Copy)`,
        createdAt: Date.now(),
      };
      return [...prev, clone];
    });
  }, []);

  const getCharacter = useCallback(
    (id: string) => {
      return characters.find(c => c.id === id);
    },
    [characters],
  );

  return {
    characters,
    addCharacter,
    updateCharacter,
    deleteCharacter,
    cloneCharacter,
    getCharacter,
  };
}
