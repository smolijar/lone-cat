import type { Character } from "@/char";

type ItemDraft = Omit<Character["items"][number], "id">;
type Locale = "en" | "cs";

type LocalizedItemDraft = Omit<ItemDraft, "name" | "note"> & {
  name: { en: string; cs: string };
  note?: { en: string; cs: string };
};

const DEFAULT_LONE_WOLF_ITEMS: LocalizedItemDraft[] = [
  { name: { en: "Dagger", cs: "Dýka" }, type: "weapon", weaponType: "dagger" },
  { name: { en: "Spear", cs: "Kopí" }, type: "weapon", weaponType: "spear" },
  { name: { en: "Mace", cs: "Palcát" }, type: "weapon", weaponType: "mace" },
  { name: { en: "Short Sword", cs: "Krátký meč" }, type: "weapon", weaponType: "short_sword" },
  { name: { en: "Warhammer", cs: "Válečné kladivo" }, type: "weapon", weaponType: "warhammer" },
  { name: { en: "Sword", cs: "Meč" }, type: "weapon", weaponType: "sword" },
  { name: { en: "Axe", cs: "Sekera" }, type: "weapon", weaponType: "axe" },
  { name: { en: "Quarterstaff", cs: "Bojová hůl" }, type: "weapon", weaponType: "quarterstaff" },
  { name: { en: "Broadsword", cs: "Široký meč" }, type: "weapon", weaponType: "broadsword" },
  { name: { en: "Bow", cs: "Luk" }, type: "weapon", weaponType: "bow" },

  {
    name: { en: "Sommerswerd", cs: "Sommerswerd" },
    type: "weapon",
    weaponType: "broadsword",
    specialItem: true,
    modifiers: [{ attribute: "cs", value: 8 }],
    note: { en: "Legendary blade", cs: "Legendární čepel" },
  },
  {
    name: { en: "Dagger of Vashna", cs: "Vašnova dýka" },
    type: "weapon",
    weaponType: "dagger",
    specialItem: true,
    modifiers: [{ attribute: "cs", value: 3 }],
  },
  {
    name: { en: "Silver Bow of Duadon", cs: "Stříbrný luk z Duadonu" },
    type: "weapon",
    weaponType: "bow",
    specialItem: true,
  },

  {
    name: { en: "Shield", cs: "Štít" },
    type: "wearable",
    wearableType: "off_hand",
    specialItem: true,
    modifiers: [{ attribute: "cs", value: 2 }],
  },
  {
    name: { en: "Helmet", cs: "Přilba" },
    type: "wearable",
    wearableType: "head",
    specialItem: true,
    modifiers: [{ attribute: "ep", value: 2 }],
  },
  {
    name: { en: "Silver Helmet", cs: "Stříbrná přilba" },
    type: "wearable",
    wearableType: "head",
    specialItem: true,
    modifiers: [{ attribute: "cs", value: 2 }],
  },
  {
    name: { en: "Chainmail Waistcoat", cs: "Kroužková vesta" },
    type: "wearable",
    wearableType: "chest",
    specialItem: true,
    modifiers: [{ attribute: "ep", value: 4 }],
  },
  {
    name: { en: "Padded Leather Waistcoat", cs: "Vycpaná kožená vesta" },
    type: "wearable",
    wearableType: "chest",
    specialItem: true,
    modifiers: [{ attribute: "ep", value: 2 }],
  },
  {
    name: { en: "Cloak", cs: "Plášť" },
    type: "wearable",
    wearableType: "back",
  },

  { name: { en: "Meal", cs: "Jídlo" }, type: "food" },
  { name: { en: "Special Rations", cs: "Speciální příděly" }, type: "food" },

  {
    name: { en: "Potion of Laumspur", cs: "Elixír z laumspuru" },
    type: "potion",
    modifiers: [{ attribute: "ep", value: 4 }],
    note: { en: "Use after combat", cs: "Použij bezprostředně po boji" },
  },
  {
    name: { en: "Potion of Alether", cs: "Lektvar z aletheru" },
    type: "potion",
    modifiers: [{ attribute: "cs", value: 2 }],
    note: { en: "+2 CS for one combat", cs: "+2 UB pro jeden boj" },
  },
  {
    name: { en: "Healing Potion", cs: "Léčivý lektvar" },
    type: "potion",
    modifiers: [{ attribute: "ep", value: 4 }],
  },
  {
    name: { en: "Oede", cs: "Oede" },
    type: "potion",
    modifiers: [{ attribute: "ep", value: 10 }],
    specialItem: true,
  },

  { name: { en: "Rope", cs: "Provaz" }, type: "tool" },
  { name: { en: "Lantern", cs: "Lucerna" }, type: "tool" },
  { name: { en: "Torch", cs: "Pochodeň" }, type: "tool" },
  { name: { en: "Tinderbox", cs: "Křesadlo" }, type: "tool" },
  { name: { en: "Quiver", cs: "Toulec" }, type: "tool" },

  {
    name: { en: "Gold Crowns", cs: "Zlaté mince" },
    type: "currency",
    note: { en: "Belt pouch limit: 50 coins", cs: "Limit měšce: 50 mincí" },
  },
  { name: { en: "Lunes", cs: "Luny" }, type: "currency" },
  { name: { en: "Knurs", cs: "Knury" }, type: "currency" },

  { name: { en: "Map of the Lastlands", cs: "Mapa Posledních zemí" }, type: "map", specialItem: true },
  { name: { en: "Map of Kalte", cs: "Mapa Kalte" }, type: "map", specialItem: true },
  { name: { en: "Message", cs: "Zpráva" }, type: "document", specialItem: true },
  { name: { en: "Scroll", cs: "Svitek" }, type: "document" },
  { name: { en: "Golden Key", cs: "Zlatý klíč" }, type: "key" },
  { name: { en: "Silver Key", cs: "Stříbrný klíč" }, type: "key" },
  { name: { en: "Crystal Star Pendant", cs: "Přívěsek Křišťálové hvězdy" }, type: "quest", specialItem: true },
  { name: { en: "Platinum Amulet", cs: "Platinový amulet" }, type: "quest", specialItem: true },
  { name: { en: "Korlinium Scabbard", cs: "Korliniová pochva" }, type: "quest", specialItem: true },
  { name: { en: "Vordak Gem", cs: "Vordakův drahokam" }, type: "gem", specialItem: true },
  { name: { en: "Green Tunic", cs: "Zelená tunika" }, type: "clothing" },
  { name: { en: "Backpack", cs: "Batoh" }, type: "misc" },
  { name: { en: "Belt Pouch", cs: "Měšec u pasu" }, type: "misc" },
];

export function getDefaultLoneWolfCatalogue(locale: Locale): ItemDraft[] {
  return DEFAULT_LONE_WOLF_ITEMS.map(item => ({
    ...item,
    name: item.name[locale],
    note: item.note?.[locale],
  }));
}
