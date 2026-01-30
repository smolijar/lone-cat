import { useI18n } from "@/i18n";
import { Button } from "./ui/button";

export function LanguageToggle() {
  const { locale, setLocale } = useI18n();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLocale(locale === "en" ? "cs" : "en")}
      className="text-xs font-medium uppercase"
    >
      {locale === "en" ? "CZ" : "EN"}
    </Button>
  );
}
