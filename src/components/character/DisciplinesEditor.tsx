import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import type { SkillDefinition } from "@/systems";
import { useI18n } from "@/i18n";

interface DisciplinesEditorProps {
  availableSkills: SkillDefinition[];
  selectedSkillIds: string[];
  lockedSkillIds?: string[];
  disciplineLimit: number;
  onAddSkill: (skillId: string) => void;
  onRemoveSkill: (skillId: string) => void;
  onEditSkill?: (skillId: string) => void;
  renderSkillIndicator?: (skillId: string) => ReactNode;
  renderSkillAction?: (skillId: string) => ReactNode;
}

type DisciplineTier = "kai" | "magnakai" | "grandmaster";

const MAGNAKAI_IDS = new Set([
  "huntmastery",
  "pathsmanship",
  "curing",
  "invisibility",
  "psiscreen",
  "nexus",
  "psisurge",
  "divination",
  "animal_control",
  "weaponmastery",
]);

const SKILL_ICONS: Record<string, string> = {
  camouflage: "ra-hood",
  hunting: "ra-archery-target",
  sixth_sense: "ra-eyeball",
  tracking: "ra-footprint",
  healing: "ra-health-increase",
  weaponskill: "ra-broadsword",
  mindshield: "ra-shield",
  mindblast: "ra-burning-eye",
  animal_kinship: "ra-wolf-head",
  mind_over_matter: "ra-brain-freeze",
  huntmastery: "ra-target-arrows",
  pathsmanship: "ra-trail",
  curing: "ra-hospital-cross",
  invisibility: "ra-cloak-and-dagger",
  psiscreen: "ra-aura",
  nexus: "ra-cycle",
  psisurge: "ra-lightning-trio",
  divination: "ra-crystal-ball",
  animal_control: "ra-pawprint",
  weaponmastery: "ra-crossed-swords",
  grand_weaponmastery: "ra-crossed-swords",
  grand_alchemy: "ra-potion",
  grand_astrology: "ra-moon-sun",
  grand_pathweaving: "ra-compass",
  grand_deliverance: "ra-radial-balance",
  grand_nexus: "ra-circle-of-circles",
  grand_kaiscreen: "ra-aura",
  grand_kaisurge: "ra-focused-lightning",
  grand_huntmastery: "ra-target-arrows",
  grand_curing: "ra-hospital-cross",
};

function getSkillTier(skillId: string): DisciplineTier {
  if (skillId.startsWith("grand_")) return "grandmaster";
  if (MAGNAKAI_IDS.has(skillId)) return "magnakai";
  return "kai";
}

export function DisciplinesEditor({
  availableSkills,
  selectedSkillIds,
  lockedSkillIds = [],
  disciplineLimit,
  onAddSkill,
  onRemoveSkill,
  onEditSkill,
  renderSkillIndicator,
  renderSkillAction,
}: DisciplinesEditorProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<DisciplineTier, boolean>>({
    kai: false,
    magnakai: false,
    grandmaster: false,
  });

  const selectedSet = useMemo(() => new Set(selectedSkillIds), [selectedSkillIds]);
  const lockedSet = useMemo(() => new Set(lockedSkillIds), [lockedSkillIds]);

  const selectedSkills = useMemo(
    () => selectedSkillIds.map(id => availableSkills.find(skill => skill.id === id)).filter(Boolean) as SkillDefinition[],
    [selectedSkillIds, availableSkills],
  );

  const addableSkills = useMemo(
    () => availableSkills.filter(skill => !selectedSet.has(skill.id)),
    [availableSkills, selectedSet],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return addableSkills.filter(skill => skill.name.toLowerCase().includes(q));
  }, [addableSkills, query]);

  const unlockedTiers = useMemo(() => {
    const tiers = new Set<DisciplineTier>();
    for (const skill of availableSkills) {
      tiers.add(getSkillTier(skill.id));
    }
    return tiers;
  }, [availableSkills]);

  const selectedByTier = useMemo(() => {
    const tiers: Record<DisciplineTier, SkillDefinition[]> = {
      kai: [],
      magnakai: [],
      grandmaster: [],
    };
    for (const skill of selectedSkills) {
      tiers[getSkillTier(skill.id)].push(skill);
    }
    return tiers;
  }, [selectedSkills]);

  const visibleTierOrder = useMemo(() => {
    const all: DisciplineTier[] = ["kai", "magnakai", "grandmaster"];
    return all.filter(tier => unlockedTiers.has(tier));
  }, [unlockedTiers]);

  const newestTier = visibleTierOrder[visibleTierOrder.length - 1] ?? null;

  useEffect(() => {
    setCollapsed(prev => {
      const next = { ...prev };
      const current = visibleTierOrder;
      const newest = current[current.length - 1];
      for (const tier of ["kai", "magnakai", "grandmaster"] as DisciplineTier[]) {
        if (!current.includes(tier)) {
          next[tier] = false;
          continue;
        }
        next[tier] = tier !== newest;
      }
      return next;
    });
  }, [visibleTierOrder]);

  const selectedManualCount = selectedSkillIds.filter(skillId => !lockedSet.has(skillId)).length;
  const maxManualCount = Math.max(0, disciplineLimit - lockedSkillIds.length);
  const canAddMore = selectedManualCount < maxManualCount;
  const suggestions = query.trim() === "" ? addableSkills : filtered;

  const handleAdd = (skillId: string) => {
    if (!canAddMore) return;
    onAddSkill(skillId);
    setQuery("");
  };

  const toggleTier = (tier: DisciplineTier) => {
    if (tier === newestTier) return;
    setCollapsed(prev => ({ ...prev, [tier]: !prev[tier] }));
  };

  const tierLabel = (tier: DisciplineTier) => {
    if (tier === "kai") return t("disciplineTierKai");
    if (tier === "magnakai") return t("disciplineTierMagnakai");
    return t("disciplineTierGrandMaster");
  };

  return (
    <div className="space-y-2 rounded-md border p-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm">{t("disciplines")}</Label>
        <span className="text-xs text-muted-foreground">
          {selectedManualCount}/{maxManualCount}
        </span>
      </div>

      <div className="space-y-2">
        {visibleTierOrder.map(tier => {
          const tierSkills = selectedByTier[tier];
          const isCollapsed = collapsed[tier];
          return (
            <div key={tier} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleTier(tier)}
                className="flex w-full items-center justify-between rounded-md border px-2 py-1"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{tierLabel(tier)}</span>
                {isCollapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
              </button>

              {!isCollapsed && (
                <div className="space-y-1">
                  {tierSkills.map(skill => {
                    const indicator = renderSkillIndicator?.(skill.id);
                    const action = renderSkillAction?.(skill.id);
                    return (
                      <div key={skill.id} className="rounded-md border px-2 py-1">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            onClick={() => onEditSkill?.(skill.id)}
                          >
                            <RpgIcon icon={SKILL_ICONS[skill.id] ?? "ra-book"} className="text-muted-foreground" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-medium">{skill.name}</div>
                              {indicator && <div className="truncate text-xs text-muted-foreground">{indicator}</div>}
                            </div>
                          </button>
                          {action}
                          {!lockedSet.has(skill.id) && (
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => onRemoveSkill(skill.id)}>
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {selectedSkills.length === 0 && (
          <div className="text-xs text-muted-foreground">{t("noDisciplines")}</div>
        )}

        <div className="rounded-md border border-dashed p-2 space-y-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => {
              window.setTimeout(() => setIsSearchFocused(false), 120);
            }}
            placeholder={t("addDiscipline")}
            disabled={!canAddMore || addableSkills.length === 0}
          />

          {canAddMore && isSearchFocused && suggestions.length > 0 && (
            <div className="max-h-40 overflow-y-auto space-y-1" onMouseDown={(e) => e.preventDefault()}>
              {suggestions.map(skill => (
                <button
                  type="button"
                  key={skill.id}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm hover:bg-secondary"
                  onClick={() => handleAdd(skill.id)}
                >
                  <RpgIcon icon={SKILL_ICONS[skill.id] ?? "ra-book"} className="text-muted-foreground" />
                  <span className="truncate">{skill.name}</span>
                </button>
              ))}
            </div>
          )}

          {!canAddMore && (
            <div className="text-xs text-muted-foreground">{t("disciplineLimitReached")}</div>
          )}

          {query.trim() !== "" && filtered.length === 0 && canAddMore && (
            <div className="text-xs text-muted-foreground">{t("noSuggestions")}</div>
          )}
        </div>
      </div>
    </div>
  );
}
