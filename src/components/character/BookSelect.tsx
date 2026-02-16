import { useI18n } from "@/i18n";
import { GameSystemId } from "@/systems";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BookSelectProps {
  systemId?: GameSystemId; // Optional: defaults to LoneWolf for backward compat
  value: string; // Book ID (e.g., "lw01")
  onChange: (bookId: string) => void;
}

export function BookSelect({ systemId = GameSystemId.LoneWolf, value, onChange }: BookSelectProps) {
  const { t, getSystemBooks } = useI18n();
  const books = getSystemBooks(systemId);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={t("selectBook")} />
      </SelectTrigger>
      <SelectContent>
        {books.map(book => (
          <SelectItem key={book.id} value={book.id}>
            <span className="text-muted-foreground mr-1">#{book.vol}</span>
            {book.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
