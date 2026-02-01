import type { Character } from "./char";
import { CharacterDetail, CharacterForm, CharacterList } from "./components/character";
import { LanguageToggle } from "./components/LanguageToggle";
import { RpgIcon } from "./components/ui/rpg-icon";
import { useCharacterStorage, useRouter, useCreateCharacterForm } from "./hooks";
import { I18nProvider, useI18n } from "./i18n";
import { createTestCharacter } from "./debug/testCharacter";
import "./index.css";

function CreateCharacterPage({
  onCreated,
  onCancel,
}: {
  onCreated: (character: Character) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const formHook = useCreateCharacterForm();

  const handleCreate = () => {
    if (!formHook.isValid) return;
    const character = formHook.createCharacter();
    onCreated(character);
  };

  return (
    <div className="space-y-4">
      <button onClick={onCancel} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
        <RpgIcon icon="ra-cancel" /> {t("cancel")}
      </button>

      <CharacterForm
        name={formHook.form.name}
        onNameChange={formHook.setName}
        bookVol={formHook.form.bookVol}
        onBookVolChange={formHook.setBookVol}
        activeTab={formHook.activeTab}
        onTabChange={(tab) => formHook.setActiveTab(tab as "roll" | "manual")}
        csRoll={formHook.form.rolls.cs}
        epRoll={formHook.form.rolls.ep}
        onCsRoll={formHook.rollCS}
        onEpRoll={formHook.rollEP}
        chickenMode={formHook.chickenMode}
        onChickenModeToggle={formHook.toggleChickenMode}
        csManual={formHook.form.manualValues.cs}
        epManual={formHook.form.manualValues.ep}
        onCsManualChange={formHook.setManualCS}
        onEpManualChange={formHook.setManualEP}
        canCreate={formHook.isValid}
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
