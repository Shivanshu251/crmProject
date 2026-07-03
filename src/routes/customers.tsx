import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Mail, Phone, Search, Users } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/crm/PageHeader";
import { EmptyState } from "@/components/crm/EmptyState";
import { UserAvatar } from "@/components/crm/UserAvatar";
import { useCrm, formatCurrency, formatDate } from "@/lib/crm-store";

export const Route = createFileRoute("/customers")({
  head: () => ({ meta: [{ title: "Customers — Pulse CRM" }] }),
  component: CustomersPage,
});

function CustomersPage() {
  const customers = useCrm((s) => s.customers);
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => customers.filter((c) => !query || `${c.name} ${c.company} ${c.email}`.toLowerCase().includes(query.toLowerCase())),
    [customers, query],
  );

  const totalMrr = customers.reduce((s, c) => s + c.mrr, 0);

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Active accounts powering your recurring revenue."
        actions={
          <div className="hidden text-right md:block">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Total MRR</p>
            <p className="text-lg font-semibold">{formatCurrency(totalMrr)}</p>
          </div>
        }
      />
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex items-center justify-end">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers…" className="h-9 pl-8" aria-label="Search customers" />
          </div>
        </div>
        <Card className="overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Users} title="No customers yet" description="Convert qualified leads to start growing your book of business." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead className="hidden md:table-cell">Company</TableHead>
                    <TableHead className="hidden lg:table-cell">Industry</TableHead>
                    <TableHead className="hidden md:table-cell">Owner</TableHead>
                    <TableHead>MRR</TableHead>
                    <TableHead className="hidden lg:table-cell">Customer since</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((c) => (
                    <TableRow key={c.id} className="group transition-colors hover:bg-muted/40">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <UserAvatar name={c.name} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{c.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{c.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{c.company}</TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{c.industry}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <UserAvatar name={c.owner} />
                          <span className="text-sm">{c.owner}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-medium">{formatCurrency(c.mrr)}</TableCell>
                      <TableCell className="hidden lg:table-cell text-xs text-muted-foreground">{formatDate(c.since)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                          <Button size="icon" variant="ghost" aria-label={`Email ${c.name}`}><Mail className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" aria-label={`Call ${c.name}`}><Phone className="h-4 w-4" /></Button>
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