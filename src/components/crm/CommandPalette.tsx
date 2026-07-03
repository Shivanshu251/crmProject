import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  Briefcase,
  CheckSquare,
  LayoutDashboard,
  Plus,
  UserPlus,
  Users,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useCrm } from "@/lib/crm-store";
import { NewLeadDialog } from "./NewLeadDialog";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: Props) {
  const navigate = useNavigate();
  const { leads, customers, deals } = useCrm((s) => s);
  const [newLeadOpen, setNewLeadOpen] = useState(false);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  const go = (to: string) => {
    onOpenChange(false);
    navigate({ to });
  };

  return (
    <>
      <CommandDialog open={open} onOpenChange={onOpenChange}>
        <CommandInput placeholder="Search leads, customers, deals, or jump to a page…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => { onOpenChange(false); setTimeout(() => setNewLeadOpen(true), 50); }}>
              <Plus /> <span>Create new lead</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Navigate">
            <CommandItem onSelect={() => go("/")}><LayoutDashboard /> Dashboard</CommandItem>
            <CommandItem onSelect={() => go("/leads")}><UserPlus /> Leads</CommandItem>
            <CommandItem onSelect={() => go("/customers")}><Users /> Customers</CommandItem>
            <CommandItem onSelect={() => go("/deals")}><Briefcase /> Deals</CommandItem>
            <CommandItem onSelect={() => go("/tasks")}><CheckSquare /> Tasks</CommandItem>
            <CommandItem onSelect={() => go("/analytics")}><BarChart3 /> Analytics</CommandItem>
          </CommandGroup>
          {leads.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Leads">
                {leads.slice(0, 6).map((l) => (
                  <CommandItem key={l.id} value={`lead ${l.name} ${l.company} ${l.email}`} onSelect={() => go("/leads")}>
                    <UserPlus />
                    <span className="flex-1">{l.name}</span>
                    <span className="text-xs text-muted-foreground">{l.company}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
          {customers.length > 0 && (
            <CommandGroup heading="Customers">
              {customers.slice(0, 6).map((c) => (
                <CommandItem key={c.id} value={`customer ${c.name} ${c.company}`} onSelect={() => go("/customers")}>
                  <Users />
                  <span className="flex-1">{c.company}</span>
                  <span className="text-xs text-muted-foreground">{c.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {deals.length > 0 && (
            <CommandGroup heading="Deals">
              {deals.slice(0, 6).map((d) => (
                <CommandItem key={d.id} value={`deal ${d.title} ${d.customer}`} onSelect={() => go("/deals")}>
                  <Briefcase />
                  <span className="flex-1 truncate">{d.title}</span>
                  <span className="text-xs text-muted-foreground">{d.stage}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
      <NewLeadDialog open={newLeadOpen} onOpenChange={setNewLeadOpen} />
    </>
  );
}