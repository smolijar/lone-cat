import { useState } from "react";
import { createCharacter } from "./char";
import type { Character } from "./char";
import { CharacterDetail, CharacterForm, CharacterList } from "./components/character";
import { LanguageToggle } from "./components/LanguageToggle";
import { RpgIcon } from "./components/ui/rpg-icon";
import { useCharacterStorage, useRouter } from "./hooks";
import { I18nProvider, useI18n } from "./i18n";
import { createTestCharacter } from "./debug/testCharacter";
import "./index.css";

interface FormState {
  name: string;
  bookVol: number;
  rolls: { cs: number | null; ep: number | null };
  manualValues: { cs: string; ep: string };
}

const DEFAULT_FORM_STATE: FormState = {
  name: "Lone Cat",
  bookVol: 1,
  rolls: { cs: null, ep: null },
  manualValues: { cs: "15", ep: "25" },
};

function CreateCharacterPage({
  onCreated,
  onCancel,
}: {
  onCreated: (character: Character) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const [chickenMode, setChickenMode] = useState(false);
  const [activeTab, setActiveTab] = useState("roll");
  const [form, setForm] = useState<FormState>(DEFAULT_FORM_STATE);

  const bothRolled = form.rolls.cs !== null && form.rolls.ep !== null;
  const manualValid =
    form.manualValues.cs !== "" &&
    form.manualValues.ep !== "" &&
    parseInt(form.manualValues.cs) >= 10 &&
    parseInt(form.manualValues.cs) <= 19 &&
    parseInt(form.manualValues.ep) >= 20 &&
    parseInt(form.manualValues.ep) <= 29;

  const canCreate = form.name.trim() !== "" && (activeTab === "roll" ? bothRolled : manualValid);

  const handleCreate = () => {
    if (!canCreate) return;

    const book = { series: "lw" as const, vol: form.bookVol };
    const character =
      activeTab === "roll"
        ? createCharacter(form.name, book, { rolls: { cs: form.rolls.cs!, ep: form.rolls.ep! } })
        : createCharacter(form.name, book, {
            values: { cs: parseInt(form.manualValues.cs), ep: parseInt(form.manualValues.ep) },
          });

    onCreated(character);
  };

  return (
    <div className="space-y-4">
      <button onClick={onCancel} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
        <RpgIcon icon="ra-cancel" /> {t("cancel")}
      </button>

      <CharacterForm
        name={form.name}
        onNameChange={name => setForm(prev => ({ ...prev, name }))}
        bookVol={form.bookVol}
        onBookVolChange={bookVol => setForm(prev => ({ ...prev, bookVol }))}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        csRoll={form.rolls.cs}
        epRoll={form.rolls.ep}
        onCsRoll={cs => setForm(prev => ({ ...prev, rolls: { ...prev.rolls, cs } }))}
        onEpRoll={ep => setForm(prev => ({ ...prev, rolls: { ...prev.rolls, ep } }))}
        chickenMode={chickenMode}
        onChickenModeToggle={() => setChickenMode(prev => !prev)}
        csManual={form.manualValues.cs}
        epManual={form.manualValues.ep}
        onCsManualChange={cs => setForm(prev => ({ ...prev, manualValues: { ...prev.manualValues, cs } }))}
        onEpManualChange={ep => setForm(prev => ({ ...prev, manualValues: { ...prev.manualValues, ep } }))}
        canCreate={canCreate}
        onCreate={handleCreate}
      />
    </div>
  );
}

function AppContent() {
  const { t } = useI18n();
  const { route, navigate } = useRouter();
  const { characters, addCharacter, updateCharacter, deleteCharacter, getCharacter } = useCharacterStorage();

  const handleCharacterCreated = (character: Character) => {
    addCharacter(character);
    navigate({ path: "character", id: character.id });
  };

  const handleCreateTestCharacter = () => {
    const testData = createTestCharacter();
    const character: Character = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      ...testData,
    } as Character;
    addCharacter(character);
    navigate({ path: "character", id: character.id });
  };

  return (
    <div className="min-h-screen w-full p-4 md:p-6">
      <div className="max-w-md mx-auto space-y-4">
        <header className="flex items-center justify-between py-2">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate({ path: "list" })}
          >
            <RpgIcon icon="ra-player" className="ra-lg text-primary" />
            <h1 className="text-xl font-black tracking-tight">{t("appTitle")}</h1>
          </div>
          <LanguageToggle />
        </header>

        {route.path === "list" && (
          <CharacterList
            characters={characters}
            onSelect={id => navigate({ path: "character", id })}
            onCreate={() => navigate({ path: "create" })}
            onCreateTest={handleCreateTestCharacter}
            onDelete={deleteCharacter}
          />
        )}

        {route.path === "create" && (
          <CreateCharacterPage onCreated={handleCharacterCreated} onCancel={() => navigate({ path: "list" })} />
        )}

        {route.path === "character" && (
          <>
            {(() => {
              const character = getCharacter(route.id);
              if (!character) {
                return (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Character not found.</p>
                    <button
                      onClick={() => navigate({ path: "list" })}
                      className="text-primary underline mt-2"
                    >
                      {t("back")}
                    </button>
                  </div>
                );
              }
              return (
                <CharacterDetail
                  character={character}
                  onBack={() => navigate({ path: "list" })}
                  onUpdate={updates => updateCharacter(character.id, updates)}
                />
              );
            })()}
          </>
        )}
      </div>
    </div>
  );
}

export function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}

export default App;
