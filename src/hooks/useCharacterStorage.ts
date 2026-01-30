import { useCallback, useEffect, useState } from "react";
import { CharacterSchema } from "@/char";
import type { Character } from "@/char";
import * as z from "zod";

const STORAGE_KEY = "lone-cat-characters";

const CharactersSchema = z.array(CharacterSchema);

function loadCharacters(): Character[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return CharactersSchema.parse(parsed);
  } catch {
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
    getCharacter,
  };
}
