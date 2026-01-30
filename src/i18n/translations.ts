export const BOOKS = [
  { vol: 1, en: "Flight from the Dark", cs: "Útok ze tmy" },
  { vol: 2, en: "Fire on the Water", cs: "Oheň na vodě" },
  { vol: 3, en: "The Caverns of Kalte", cs: "Kaltské jeskyně" },
  { vol: 4, en: "The Chasm of Doom", cs: "Rokle zkázy" },
  { vol: 5, en: "Shadow on the Sand", cs: "Stín na písku" },
  { vol: 6, en: "The Kingdoms of Terror", cs: "Království děsu" },
  { vol: 7, en: "Castle Death", cs: "Hrad smrti" },
  { vol: 8, en: "The Jungle of Horrors", cs: "Džungle hrůzy" },
  { vol: 9, en: "The Cauldron of Fear", cs: "Kotel strachu" },
  { vol: 10, en: "The Dungeons of Torgar", cs: "Torgarské kobky" },
  { vol: 11, en: "The Prisoners of Time", cs: "Zajatci času" },
  { vol: 12, en: "The Masters of Darkness", cs: "Páni temnot" },
  { vol: 13, en: "The Plague Lords of Ruel", cs: "Prokletí z Ruelu" },
  { vol: 14, en: "The Captives of Kaag", cs: "Zajatec Kaagu" },
  { vol: 15, en: "The Darke Crusade", cs: "Křížová výprava" },
  { vol: 16, en: "The Legacy of Vashna", cs: "Vashnův odkaz" },
  { vol: 17, en: "The Deathlord of Ixia", cs: "Legie mrtvých" },
  { vol: 18, en: "Dawn of the Dragons", cs: "Úsvit draků" },
  { vol: 19, en: "Wolf's Bane", cs: "Stín Vlka" },
  { vol: 20, en: "The Curse of Naar", cs: "Naarova kletba" },
  { vol: 21, en: "Voyage of the Moonstone", cs: "Cesta měsíčního kamene" },
  { vol: 22, en: "The Buccaneers of Shadaki", cs: "Piráti Shadaku" },
  { vol: 23, en: "Mydnight's Hero", cs: null },
  { vol: 24, en: "Rune War", cs: null },
  { vol: 25, en: "Trail of the Wolf", cs: null },
  { vol: 26, en: "The Fall of Blood Mountain", cs: null },
  { vol: 27, en: "Vampirium", cs: null },
  { vol: 28, en: "The Hunger of Sejanoz", cs: null },
  { vol: 29, en: "The Storms of Chai", cs: null },
  { vol: 30, en: "Dead in the Deep", cs: null },
  { vol: 31, en: "The Dusk of Eternal Night", cs: null },
  { vol: 32, en: "Light of the Kai", cs: null },
] as const;

export type Locale = "en" | "cs";

export const translations = {
  en: {
    // App
    appTitle: "Lone Cat",
    
    // Character list
    characters: "Characters",
    newCharacter: "New",
    noCharacters: "No characters yet",
    
    // Character form
    name: "Name",
    book: "Book",
    selectBook: "Select book...",
    newTab: "New",
    existingTab: "Existing",
    chickenMode: "Chicken Mode",
    create: "Create",
    cancel: "Cancel",
    
    // Character detail
    back: "Back",
    page: "¶",
    editCharacter: "Edit Character",
    
    // Attributes
    combatSkill: "Combat Skill",
    combatSkillShort: "CS",
    endurance: "Endurance",
    enduranceShort: "EP",
    base: "Base",
    current: "Current",
    save: "Save",
    capacity: "Capacity",
    fromItems: "from items",
    effective: "Effective",
    
    // Items
    addWeapon: "Add Weapon",
    addBackpackItem: "Add Backpack Item",
    addSpecialItem: "Add Special Item",
    weapons: "Weapons",
    backpack: "Backpack",
    specialItems: "Special Items",
    addItem: "Add Item",
    editItem: "Edit Item",
    itemName: "Name",
    itemType: "Type",
    weaponType: "Weapon Type",
    wearableType: "Wearable Type",
    note: "Note",
    modifiers: "Modifiers",
    addModifier: "Add Modifier",
    delete: "Delete",
    use: "Use",
    
    // Item types
    food: "Food",
    wearable: "Wearable",
    weapon: "Weapon",
    potion: "Potion",
    key: "Key",
    map: "Map",
    gem: "Gem",
    misc: "Misc",
    
    // Series
    loneWolf: "Lone Wolf",
    
    // Language
    language: "Language",
    english: "English",
    czech: "Czech",
  },
  cs: {
    // App
    appTitle: "Lone Cat",
    
    // Character list
    characters: "Postavy",
    newCharacter: "Nová",
    noCharacters: "Zatím žádné postavy",
    
    // Character form
    name: "Jméno",
    book: "Kniha",
    selectBook: "Vyber knihu...",
    newTab: "Nová",
    existingTab: "Existující",
    chickenMode: "Kuřecí režim",
    create: "Vytvořit",
    cancel: "Zrušit",
    
    // Character detail
    back: "Zpět",
    page: "¶",
    editCharacter: "Upravit postavu",
    
    // Attributes
    combatSkill: "Umění boje",
    combatSkillShort: "UB",
    endurance: "Kondice",
    enduranceShort: "KB",
    base: "Základ",
    current: "Aktuální",
    save: "Uložit",
    capacity: "Kapacita",
    fromItems: "z předmětů",
    effective: "Efektivní",
    
    // Items
    addWeapon: "Přidat zbraň",
    addBackpackItem: "Přidat do batohu",
    addSpecialItem: "Přidat zvláštní předmět",
    weapons: "Zbraně",
    backpack: "Batoh",
    specialItems: "Zvláštní předměty",
    addItem: "Přidat předmět",
    editItem: "Upravit předmět",
    itemName: "Název",
    itemType: "Typ",
    weaponType: "Typ zbraně",
    wearableType: "Typ brnění",
    note: "Poznámka",
    modifiers: "Modifikátory",
    addModifier: "Přidat modifikátor",
    delete: "Smazat",
    use: "Použít",
    
    // Item types
    food: "Jídlo",
    wearable: "Brnění",
    weapon: "Zbraň",
    potion: "Lektvar",
    key: "Klíč",
    map: "Mapa",
    gem: "Drahokam",
    misc: "Různé",
    
    // Series
    loneWolf: "Lone Wolf",
    
    // Language
    language: "Jazyk",
    english: "Angličtina",
    czech: "Čeština",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export function getBookName(vol: number, locale: Locale): string {
  const book = BOOKS.find(b => b.vol === vol);
  if (!book) return `Book ${vol}`;
  if (locale === "cs" && book.cs) return book.cs;
  return book.en;
}
