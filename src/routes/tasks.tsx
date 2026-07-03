import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarClock, CheckSquare, Plus, Trash2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/crm/PageHeader";
import { EmptyState } from "@/components/crm/EmptyState";
import { PriorityBadge } from "@/components/crm/StatusBadge";
import { crm, useCrm, type Task, type TaskPriority } from "@/lib/crm-store";

export const Route = createFileRoute("/tasks")({
  head: () => ({ meta: [{ title: "Tasks — Pulse CRM" }] }),
  component: TasksPage,
});

function dueLabel(iso: string) {
  const due = new Date(iso); due.setHours(0, 0, 0, 0);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return { label: "Today", tone: "text-warning-foreground bg-warning/20" };
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, tone: "text-destructive bg-destructive/10" };
  if (diff === 1) return { label: "Tomorrow", tone: "text-foreground bg-muted" };
  if (diff <= 7) return { label: `In ${diff}d`, tone: "text-foreground bg-muted" };
  return { label: due.toLocaleDateString(), tone: "text-muted-foreground bg-muted" };
}

function TasksPage() {
  const tasks = useCrm((s) => s.tasks);
  const [filter, setFilter] = useState<"open" | "all" | "done">("open");

  const filtered = useMemo(() => {
    const arr =
      filter === "open" ? tasks.filter((t) => !t.done)
      : filter === "done" ? tasks.filter((t) => t.done)
      : tasks;
    return [...arr].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [tasks, filter]);

  return (
    <div>
      <PageHeader
        title="Tasks & follow-ups"
        description="Stay on top of every commitment with your accounts."
        actions={<NewTaskDialog />}
      />
      <div className="space-y-4 p-4 sm:p-6">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList>
            <TabsTrigger value="open">Open <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px]">{tasks.filter((t) => !t.done).length}</span></TabsTrigger>
            <TabsTrigger value="done">Done <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px]">{tasks.filter((t) => t.done).length}</span></TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
        <Card className="overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={CheckSquare}
                title="Nothing on your plate"
                description="You're all caught up. Schedule a follow-up to keep deals moving."
                action={<NewTaskDialog />}
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {filtered.map((t) => {
                const d = dueLabel(t.dueDate);
                return (
                  <li key={t.id} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 sm:px-6">
                    <Checkbox
                      checked={t.done}
                      onCheckedChange={() => {
                        crm.toggleTask(t.id);
                        toast(t.done ? "Reopened" : "Marked complete");
                      }}
                      aria-label={`Mark ${t.title} ${t.done ? "open" : "done"}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-medium ${t.done ? "text-muted-foreground line-through" : ""}`}>{t.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{t.relatedTo} · {t.type}</p>
                    </div>
                    <span className={`hidden sm:inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${d.tone}`}>
                      <CalendarClock className="h-3 w-3" /> {d.label}
                    </span>
                    <PriorityBadge priority={t.priority} />
                    <Button
                      size="icon" variant="ghost"
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                      aria-label="Delete task"
                      onClick={() => { crm.deleteTask(t.id); toast("Task removed"); }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function NewTaskDialog() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<Task, "id" | "done">>({
    title: "",
    dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    priority: "medium",
    type: "follow-up",
    relatedTo: "",
  });

  function submit() {
    if (!form.title) { toast.error("Title is required"); return; }
    crm.addTask({ ...form, dueDate: new Date(form.dueDate).toISOString() });
    toast.success("Task scheduled");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5"><Plus className="h-4 w-4" /> New task</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule a task</DialogTitle>
          <DialogDescription>Plan a follow-up, call or meeting.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Send proposal to Acme" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="due">Due</Label>
            <Input id="due" type="date" value={form.dueDate.slice(0, 10)} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="priority">Priority</Label>
            <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as TaskPriority })}>
              <SelectTrigger id="priority"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="type">Type</Label>
            <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as Task["type"] })}>
              <SelectTrigger id="type"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["call","email","meeting","follow-up","other"] as Task["type"][]).map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="related">Related to</Label>
            <Input id="related" value={form.relatedTo ?? ""} onChange={(e) => setForm({ ...form, relatedTo: e.target.value })} placeholder="Acme Corp" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit}>Create task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}