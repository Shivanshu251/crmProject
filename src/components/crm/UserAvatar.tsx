import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/crm-store";
import { cn } from "@/lib/utils";

const palette = [
  "bg-chart-1/20 text-chart-1",
  "bg-chart-2/20 text-chart-2",
  "bg-chart-3/20 text-chart-3",
  "bg-chart-4/20 text-chart-4",
  "bg-chart-5/20 text-chart-5",
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function UserAvatar({ name, className }: { name: string; className?: string }) {
  const color = palette[hash(name) % palette.length];
  return (
    <Avatar className={cn("h-7 w-7", className)}>
      <AvatarFallback className={cn("text-[10px] font-semibold", color)}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}