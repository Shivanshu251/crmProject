import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Briefcase, Plus } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/crm/PageHeader";
import { EmptyState } from "@/components/crm/EmptyState";
import { UserAvatar } from "@/components/crm/UserAvatar";
import {
  crm, useCrm, formatCurrency, formatDate, stageLabels, stageOrder,
  type DealStage,
} from "@/lib/crm-store";

export const Route = createFileRoute("/deals")({
  head: () => ({ meta: [{ title: "Deals — Pulse CRM" }] }),
  component: DealsPage,
});

const stageAccent: Record<DealStage, string> = {
  lead: "border-t-muted-foreground/40",
  qualified: "border-t-chart-1",
  proposal: "border-t-chart-3",
  negotiation: "border-t-chart-4",
  won: "border-t-success",
  lost: "border-t-destructive",
};

function DealsPage() {
  const deals = useCrm((s) => s.deals);
  const customers = useCrm((s) => s.customers);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<DealStage | null>(null);

  const grouped = useMemo(() => {
    const map: Record<DealStage, typeof deals> = {
      lead: [], qualified: [], proposal: [], negotiation: [], won: [], lost: [],
    };
    deals.forEach((d) => map[d.stage].push(d));
    return map;
  }, [deals]);

  return (
    <div>
      <PageHeader
        title="Deals"
        description="Drag deals across stages to keep your pipeline current."
        actions={<NewDealDialog companies={customers.map((c) => c.company)} />}
      />
      <div className="p-4 sm:p-6">
        <div className="flex gap-4 overflow-x-auto pb-2">
          {stageOrder.map((stage) => {
            const items = grouped[stage];
            const total = items.reduce((s, d) => s + d.value, 0);
            const isOver = overStage === stage;
            return (
              <div
                key={stage}
                className={`flex w-72 shrink-0 flex-col rounded-xl bg-muted/40 transition-colors ${isOver ? "bg-accent/60 ring-2 ring-primary/30" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setOverStage(stage); }}
                onDragLeave={() => setOverStage((s) => (s === stage ? null : s))}
                onDrop={() => {
                  if (dragId) {
                    const deal = deals.find((d) => d.id === dragId);
                    if (deal && deal.stage !== stage) {
                      crm.moveDeal(dragId, stage);
                      toast.success(`Moved to ${stageLabels[stage]}`);
                    }
                  }
                  setDragId(null); setOverStage(null);
                }}
              >
                <div className={`flex items-center justify-between rounded-t-xl border-t-4 bg-card px-3 py-2.5 ${stageAccent[stage]}`}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{stageLabels[stage]}</p>
                    <p className="text-xs text-muted-foreground">{items.length} · {formatCurrency(total)}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 p-2 min-h-[120px]">
                  {items.length === 0 ? (
                    <p className="px-2 py-6 text-center text-xs text-muted-foreground">No deals here</p>
                  ) : (
                    items.map((d) => (
                      <div
                        key={d.id}
                        draggable
                        onDragStart={() => setDragId(d.id)}
                        onDragEnd={() => { setDragId(null); setOverStage(null); }}
                        className="cursor-grab rounded-lg border border-border bg-card p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing"
                      >
                        <p className="line-clamp-2 text-sm font-medium">{d.title}</p>
                        <p className="mt-1 text-sm font-semibold text-foreground">{formatCurrency(d.value)}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <UserAvatar name={d.owner} className="h-6 w-6" />
                            <span className="text-xs text-muted-foreground">{d.probability}%</span>
                          </div>
                          <span className="text-xs text-muted-foreground">{formatDate(d.closeDate)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {deals.length === 0 && (
          <div className="mt-6">
            <EmptyState icon={Briefcase} title="No deals yet" description="Add deals to start tracking revenue opportunities." />
          </div>
        )}
      </div>
    </div>
  );
}

function NewDealDialog({ companies }: { companies: string[] }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    customer: companies[0] ?? "",
    value: 10000,
    stage: "qualified" as DealStage,
    owner: "Shivanshu",
    closeDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    probability: 40,
  });

  function submit() {
    if (!form.title || !form.customer) {
      toast.error("Title and customer are required");
      return;
    }
    crm.addDeal({ ...form, closeDate: new Date(form.closeDate).toISOString() });
    toast.success("Deal added to pipeline");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5"><Plus className="h-4 w-4" /> New deal</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create deal</DialogTitle>
          <DialogDescription>Track a new revenue opportunity.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="title">Deal title</Label>
            <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Acme — Annual subscription" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="customer">Customer</Label>
            <Select value={form.customer} onValueChange={(v) => setForm({ ...form, customer: v })}>
              <SelectTrigger id="customer"><SelectValue /></SelectTrigger>
              <SelectContent>
                {companies.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="value">Value (USD)</Label>
            <Input id="value" type="number" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) || 0 })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="stage">Stage</Label>
            <Select value={form.stage} onValueChange={(v) => setForm({ ...form, stage: v as DealStage })}>
              <SelectTrigger id="stage"><SelectValue /></SelectTrigger>
              <SelectContent>
                {stageOrder.map((s) => <SelectItem key={s} value={s}>{stageLabels[s]}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prob">Probability (%)</Label>
            <Input id="prob" type="number" min={0} max={100} value={form.probability} onChange={(e) => setForm({ ...form, probability: Number(e.target.value) || 0 })} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="close">Expected close</Label>
            <Input id="close" type="date" value={form.closeDate} onChange={(e) => setForm({ ...form, closeDate: e.target.value })} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit}>Create deal</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}