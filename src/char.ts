import * as z from "zod";

export const StaticAttributeSchema = z.object({
  base: z.number(),
});

export const DynamicAttributeSchema = z.object({
  base: z.number(),
  current: z.number(),
});

export const AttributeSetSchema = z.object({
  cs: StaticAttributeSchema,
  ep: DynamicAttributeSchema,
  rn: StaticAttributeSchema,
});

export const BookSchema = z.object({
  series: z.enum(["lw"]),
  vol: z.number().min(1),
});

export const CharacterSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  attributes: AttributeSetSchema,
  book: BookSchema,
  pageRef: z.number().min(1),
  createdAt: z.number(),
});

export type StaticAttribute = z.infer<typeof StaticAttributeSchema>;
export type DynamicAttribute = z.infer<typeof DynamicAttributeSchema>;
export type AttributeSet = z.infer<typeof AttributeSetSchema>;
export type Book = z.infer<typeof BookSchema>;
export type Character = z.infer<typeof CharacterSchema>;

export const SERIES_NAMES: Record<Book["series"], string> = {
  lw: "Lone Wolf",
};

export const createAttributeSet = (
  params: { rolls: { cs: number; ep: number } } | { values: { cs: number; ep: number } },
): AttributeSet => {
  const cs = "values" in params ? params.values.cs : 10 + params.rolls.cs;
  const ep = "values" in params ? params.values.ep : 20 + params.rolls.ep;

  return {
    cs: { base: cs },
    ep: { base: ep, current: ep },
    rn: { base: 0 },
  };
};

export const createCharacter = (
  name: string,
  book: Book,
  params: { rolls: { cs: number; ep: number } } | { values: { cs: number; ep: number } },
): Character => ({
  id: crypto.randomUUID(),
  name,
  book,
  pageRef: 1,
  attributes: createAttributeSet(params),
  createdAt: Date.now(),
});
