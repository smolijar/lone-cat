import { useI18n } from "@/i18n";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface CharacterSettingsProps {
  specialCapacity?: number;
  defaultSpecialCapacity: number;
  onSpecialCapacityChange: (value: number) => void;
  onSpecialCapacityReset: () => void;
  onExportCatalogue: () => void;
  onImportCatalogue: (file: File) => void;
  hasHealingDiscipline?: boolean;
  healingCapEnabled?: boolean;
  healingCharges?: { current: number; max: number };
  onHealingCapEnabledChange?: (enabled: boolean) => void;
  onHealingMaxUsesChange?: (max: number) => void;
  hasCuringDiscipline?: boolean;
  curingCapEnabled?: boolean;
  curingCharges?: { current: number; max: number };
  onCuringCapEnabledChange?: (enabled: boolean) => void;
  onCuringMaxUsesChange?: (max: number) => void;
  snapshots?: { id: string; name: string; createdAt: number }[];
  onSaveSnapshot?: (name: string) => void;
  onRestoreSnapshot?: (snapshotId: string) => void;
  onDeleteSnapshot?: (snapshotId: string) => void;
}

function ChargeSettingsSection({
  title,
  capLabel,
  maxLabel,
  usesLeftLabel,
  enabled,
  charges,
  onEnabledChange,
  onMaxChange,
}: {
  title: string;
  capLabel: string;
  maxLabel: string;
  usesLeftLabel: string;
  enabled?: boolean;
  charges?: { current: number; max: number };
  onEnabledChange?: (enabled: boolean) => void;
  onMaxChange?: (max: number) => void;
}) {
  return (
    <div className="space-y-2 border-t pt-3">
      <div className="text-sm font-medium">{title}</div>
      <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
        <Checkbox checked={enabled === true} onCheckedChange={(checked) => onEnabledChange?.(checked === true)} />
        {capLabel}
      </label>

      {enabled && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs">{maxLabel}</Label>
            <NumberInput value={charges?.max ?? 3} min={1} max={99} onChange={(max) => onMaxChange?.(max)} />
          </div>
          <div className="text-xs text-muted-foreground">
            {usesLeftLabel}: {charges?.current ?? 0}/{charges?.max ?? 0}
          </div>
        </div>
      )}
    </div>
  );
}

export function CharacterSettings({
  specialCapacity,
  defaultSpecialCapacity,
  onSpecialCapacityChange,
  onSpecialCapacityReset,
  onExportCatalogue,
  onImportCatalogue,
  hasHealingDiscipline,
  healingCapEnabled,
  healingCharges,
  onHealingCapEnabledChange,
  onHealingMaxUsesChange,
  hasCuringDiscipline,
  curingCapEnabled,
  curingCharges,
  onCuringCapEnabledChange,
  onCuringMaxUsesChange,
  snapshots = [],
  onSaveSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
}: CharacterSettingsProps) {
  const { t } = useI18n();
  const value = specialCapacity ?? defaultSpecialCapacity;
  const [snapshotName, setSnapshotName] = useState("");

  const handleSaveSnapshot = () => {
    onSaveSnapshot?.(snapshotName.trim());
    setSnapshotName("");
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-sm">{t("specialItemCapacity")}</Label>
        <div className="text-xs text-muted-foreground">{t("specialCapacityHelp")}</div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <NumberInput value={value} onChange={onSpecialCapacityChange} min={0} />
        <div className="text-xs text-muted-foreground">
          {t("defaultValue")}: {defaultSpecialCapacity}
        </div>
      </div>
      <Button variant="ghost" size="sm" className="w-fit" onClick={onSpecialCapacityReset} disabled={specialCapacity === undefined}>
        {t("resetToDefault")}
      </Button>

      {hasHealingDiscipline && (
        <ChargeSettingsSection
          title={t("healingSettings")}
          capLabel={t("healingCap")}
          maxLabel={t("healingMaxUses")}
          usesLeftLabel={t("healingUsesLeft")}
          enabled={healingCapEnabled}
          charges={healingCharges}
          onEnabledChange={onHealingCapEnabledChange}
          onMaxChange={onHealingMaxUsesChange}
        />
      )}

      {hasCuringDiscipline && (
        <ChargeSettingsSection
          title={t("curingSettings")}
          capLabel={t("curingCap")}
          maxLabel={t("curingMaxUses")}
          usesLeftLabel={t("curingUsesLeft")}
          enabled={curingCapEnabled}
          charges={curingCharges}
          onEnabledChange={onCuringCapEnabledChange}
          onMaxChange={onCuringMaxUsesChange}
        />
      )}

      <div className="space-y-2 border-t pt-3">
        <div className="text-sm font-medium">{t("snapshots")}</div>
        <div className="flex items-center gap-2">
          <Input
            value={snapshotName}
            onChange={(event) => setSnapshotName(event.target.value)}
            placeholder={t("snapshotNamePlaceholder")}
            className="h-8 text-xs"
          />
          <Button size="sm" variant="outline" onClick={handleSaveSnapshot}>
            {t("saveSnapshot")}
          </Button>
        </div>

        {snapshots.length === 0 ? (
          <div className="text-xs text-muted-foreground">{t("noSnapshots")}</div>
        ) : (
          <div className="space-y-1">
            {snapshots.map(snapshot => (
              <div key={snapshot.id} className="flex items-center justify-between gap-2 rounded-md border px-2 py-1">
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium">{snapshot.name}</div>
                  <div className="text-[11px] text-muted-foreground">{new Date(snapshot.createdAt).toLocaleString()}</div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => onRestoreSnapshot?.(snapshot.id)}>
                    {t("restore")}
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => onDeleteSnapshot?.(snapshot.id)}>
                    {t("delete")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2 border-t pt-3">
        <div className="text-sm font-medium">{t("catalogue")}</div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={onExportCatalogue}>
            {t("export")}
          </Button>
          <label className="cursor-pointer">
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onImportCatalogue(file);
                event.currentTarget.value = "";
              }}
            />
            <span className="inline-flex items-center justify-center rounded-md border px-3 py-1 text-xs hover:bg-accent/50">
              {t("import")}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
