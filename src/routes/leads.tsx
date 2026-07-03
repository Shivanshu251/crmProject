import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Mail, Phone, Search, Trash2, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { PageHeader } from "@/components/crm/PageHeader";
import { EmptyState } from "@/components/crm/EmptyState";
import { LeadStatusBadge } from "@/components/crm/StatusBadge";
import { UserAvatar } from "@/components/crm/UserAvatar";
import { NewLeadDialog } from "@/components/crm/NewLeadDialog";
import { crm, useCrm, formatCurrency, formatDate, type LeadStatus } from "@/lib/crm-store";

export const Route = createFileRoute("/leads")({
  head: () => ({ meta: [{ title: "Leads — Pulse CRM" }] }),
  component: LeadsPage,
});

const statuses: { value: LeadStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "lost", label: "Lost" },
];

function LeadsPage() {
  const leads = useCrm((s) => s.leads);
  const [filter, setFilter] = useState<LeadStatus | "all">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (filter !== "all" && l.status !== filter) return false;
      if (query && !`${l.name} ${l.company} ${l.email}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [leads, filter, query]);

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Capture and qualify new opportunities before they hit your pipeline."
        actions={<NewLeadDialog />}
      />

      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as LeadStatus | "all")}>
            <TabsList>
              {statuses.map((s) => (
                <TabsTrigger key={s.value} value={s.value}>
                  {s.label}
                  <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {s.value === "all" ? leads.length : leads.filter((l) => l.status === s.value).length}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search leads…" className="h-9 pl-8" aria-label="Search leads" />
          </div>
        </div>

        <Card className="overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={UserPlus}
                title="No leads found"
                description="Try adjusting your filters, or capture a new lead to get started."
                action={<NewLeadDialog />}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lead</TableHead>
                    <TableHead className="hidden md:table-cell">Company</TableHead>
                    <TableHead className="hidden lg:table-cell">Source</TableHead>
                    <TableHead className="hidden md:table-cell">Owner</TableHead>
                    <TableHead className="hidden sm:table-cell">Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((l) => (
                    <TableRow key={l.id} className="group transition-colors hover:bg-muted/40">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <UserAvatar name={l.name} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{l.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{l.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{l.company}</TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{l.source}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <UserAvatar name={l.owner} />
                          <span className="text-sm">{l.owner}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm font-medium">{formatCurrency(l.value)}</TableCell>
                      <TableCell><LeadStatusBadge status={l.status} /></TableCell>
                      <TableCell className="hidden lg:table-cell text-xs text-muted-foreground">{formatDate(l.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                          <Button size="icon" variant="ghost" aria-label={`Email ${l.name}`}><Mail className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" aria-label={`Call ${l.name}`}><Phone className="h-4 w-4" /></Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="gap-1"
                            onClick={() => {
                              crm.convertLead(l.id);
                              toast.success(`${l.name} converted to customer`);
                            }}
                          >
                            Convert <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Delete lead"
                            onClick={() => { crm.deleteLead(l.id); toast(`Lead removed`); }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// NewLeadDialog now lives in components/crm/NewLeadDialog.tsx