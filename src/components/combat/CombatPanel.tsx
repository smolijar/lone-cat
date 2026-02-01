import type { Character, CompletedCombat } from "@/char";
import { CombatSetup } from "./CombatSetup";
import { CombatActive } from "./CombatActive";
import { CombatResult } from "./CombatResult";
import { useCombat } from "@/hooks";

interface CombatPanelProps {
  character: Character;
  onComplete: (finalEp: number, consumedItemIds: string[], completedCombat: CompletedCombat) => void;
  onCancel: () => void;
}

export function CombatPanel({ character, onComplete, onCancel }: CombatPanelProps) {
  const combat = useCombat(character);

  const handleBeginCombat = () => {
    combat.beginCombat();
  };

  const handleConsumePotion = (itemId: string) => {
    combat.consumePotion(itemId);
  };

  const handleExit = () => {
    onCancel();
  };

  const handleApplyResults = () => {
    const completedCombat = combat.applyResults();
    const consumedItemIds = combat.state.consumedPotions.map(cp => cp.itemId);
    onComplete(combat.state.playerCurrentEp, consumedItemIds, completedCombat);
  };

  const handleDiscardResults = () => {
    onCancel();
  };

  if (combat.state.status === "setup") {
    return (
      <CombatSetup
        character={character}
        state={combat.state}
        onUpdateState={combat.updateState}
        onBeginCombat={handleBeginCombat}
        onCancel={onCancel}
        onConsumePotion={handleConsumePotion}
      />
    );
  }

  if (combat.state.status === "active") {
    return (
      <CombatActive
        character={character}
        state={combat.state}
        onUpdateState={combat.updateState}
        onRoll={combat.handleRoll}
        onFlee={combat.handleFlee}
        onExit={handleExit}
      />
    );
  }

  return (
    <CombatResult
      state={combat.state}
      onApply={handleApplyResults}
      onDiscard={handleDiscardResults}
    />
  );
}
