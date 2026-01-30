import { cn } from "@/lib/utils";

interface RpgIconProps {
  icon: string;
  className?: string;
}

export function RpgIcon({ icon, className }: RpgIconProps) {
  return <i className={cn("ra", icon, className)} />;
}
