import type { Character, Modifier } from "@/char";
import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";

interface ModifierFormProps {
  modifiers: Modifier[];
  onChange: (modifiers: Modifier[]) => void;
}

export function ModifierForm({ modifiers, onChange }: ModifierFormProps) {
  const { t } = useI18n();
  
  const handleAdd = () => {
    onChange([...modifiers, { attribute: "cs", value: 0 }]);
  };

  const handleRemove = (index: number) => {
    onChange(modifiers.filter((_, i) => i !== index));
  };

  const handleUpdate = (index: number, field: keyof Modifier, value: string | number) => {
    const updated = modifiers.map((mod, i) => {
      if (i !== index) return mod;
      if (field === "value") {
        return { ...mod, value: value as number };
      } else if (field === "attribute") {
        return { ...mod, attribute: value as "cs" | "ep" | "rn" };
      } else {
        return { ...mod, note: value as string };
      }
    });
    onChange(updated);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{t("modifiers")}</label>
        <Button type="button" size="sm" variant="outline" onClick={handleAdd}>
          {t("addModifier")}
        </Button>
      </div>
      {modifiers.length === 0 ? (
        <p className="text-xs text-muted-foreground">{t("modifiers")}: 0</p>
      ) : (
        <div className="space-y-2">
          {modifiers.map((mod, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center gap-2">
                <Select
                  value={mod.attribute}
                  onValueChange={val => handleUpdate(index, "attribute", val)}
                >
                  <SelectTrigger className="w-24" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cs">{t("combatSkillShort")}</SelectItem>
                    <SelectItem value="ep">{t("enduranceShort")}</SelectItem>
                    <SelectItem value="rn">{t("randomNumberShort")}</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  value={mod.value}
                  onChange={e => handleUpdate(index, "value", parseInt(e.target.value) || 0)}
                  className="w-20 h-8 text-sm"
                  placeholder="0"
                />
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => handleRemove(index)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <Input
                type="text"
                value={mod.note || ""}
                onChange={e => handleUpdate(index, "note", e.target.value)}
                className="h-8 text-sm"
                placeholder={`${t("note")} (${t("optional")})`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
