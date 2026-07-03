import { cn } from "@/lib/utils";
import type { DealStage, LeadStatus, TaskPriority } from "@/lib/crm-store";

const leadStyles: Record<LeadStatus, string> = {
  new: "bg-chart-1/10 text-chart-1 ring-chart-1/20",
  contacted: "bg-warning/15 text-warning-foreground ring-warning/30",
  qualified: "bg-success/15 text-success ring-success/30",
  lost: "bg-destructive/10 text-destructive ring-destructive/20",
};

const stageStyles: Record<DealStage, string> = {
  lead: "bg-muted text-muted-foreground ring-border",
  qualified: "bg-chart-1/10 text-chart-1 ring-chart-1/20",
  proposal: "bg-chart-3/15 text-chart-3 ring-chart-3/20",
  negotiation: "bg-chart-4/15 text-chart-4 ring-chart-4/20",
  won: "bg-success/15 text-success ring-success/30",
  lost: "bg-destructive/10 text-destructive ring-destructive/20",
};

const priorityStyles: Record<TaskPriority, string> = {
  low: "bg-muted text-muted-foreground ring-border",
  medium: "bg-chart-1/10 text-chart-1 ring-chart-1/20",
  high: "bg-destructive/10 text-destructive ring-destructive/20",
};

function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return <Pill className={leadStyles[status]}>{status}</Pill>;
}
export function DealStageBadge({ stage }: { stage: DealStage }) {
  return <Pill className={stageStyles[stage]}>{stage}</Pill>;
}
export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Pill className={priorityStyles[priority]}>{priority}</Pill>;
}