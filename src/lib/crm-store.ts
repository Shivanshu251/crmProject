import { useSyncExternalStore } from "react";

export type LeadStatus = "new" | "contacted" | "qualified" | "lost";
export type DealStage = "lead" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
export type TaskPriority = "low" | "medium" | "high";

export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  source: string;
  status: LeadStatus;
  value: number;
  owner: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  industry: string;
  mrr: number;
  owner: string;
  since: string;
  convertedFromLeadId?: string;
}

export interface Deal {
  id: string;
  title: string;
  customer: string;
  value: number;
  stage: DealStage;
  owner: string;
  closeDate: string;
  probability: number;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: TaskPriority;
  done: boolean;
  relatedTo?: string;
  type: "call" | "email" | "meeting" | "follow-up" | "other";
}

interface State {
  leads: Lead[];
  customers: Customer[];
  deals: Deal[];
  tasks: Task[];
}

const owners = ["Shivanshu", "Maya Patel", "Jordan Reed", "Sam Rivera"];
const sources = ["Website", "Referral", "LinkedIn", "Cold Email", "Event", "Ads"];
const industries = ["SaaS", "E-commerce", "Finance", "Healthcare", "Manufacturing", "Education"];
const companies = [
  "Acme Corp", "Globex", "Initech", "Umbrella Labs", "Hooli", "Soylent",
  "Stark Industries", "Wayne Enterprises", "Vandelay", "Pied Piper",
  "Massive Dynamic", "Wonka Industries", "Cyberdyne", "Tyrell Corp",
];
const firstNames = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Sophia", "Mason", "Isabella", "Lucas", "Mia", "Aiden", "Zoe", "Logan"];
const lastNames = ["Walker", "Hayes", "Brooks", "Mendez", "Sato", "Khan", "Romano", "Becker", "Park", "Nguyen", "Diallo", "Schmidt"];

// Deterministic PRNG so SSR and client hydrate identically.
function mulberry32(seedValue: number) {
  let a = seedValue >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20260623);
function rand<T>(arr: T[]): T { return arr[Math.floor(rng() * arr.length)]; }
// Fixed base date keeps SSR and client snapshots identical.
const BASE = new Date("2026-06-23T12:00:00.000Z").getTime();
const DAY = 86_400_000;
function daysAgo(n: number) { return new Date(BASE - n * DAY).toISOString(); }
function daysAhead(n: number) { return new Date(BASE + n * DAY).toISOString(); }

function seed(): State {
  const leads: Lead[] = Array.from({ length: 18 }).map((_, i) => {
    const fn = rand(firstNames), ln = rand(lastNames);
    const company = rand(companies);
    return {
      id: `L-${1000 + i}`,
      name: `${fn} ${ln}`,
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g, "")}.com`,
      company,
      phone: `+1 (555) ${String(100 + i).padStart(3, "0")}-${String(1000 + i * 7 % 9000).padStart(4, "0")}`,
      source: rand(sources),
      status: rand<LeadStatus>(["new", "new", "contacted", "qualified", "contacted", "lost"]),
      value: Math.round((2000 + rng() * 48000) / 100) * 100,
      owner: rand(owners),
      createdAt: daysAgo(Math.floor(rng() * 30)),
    };
  });

  const customers: Customer[] = Array.from({ length: 12 }).map((_, i) => {
    const fn = rand(firstNames), ln = rand(lastNames);
    const company = rand(companies);
    return {
      id: `C-${2000 + i}`,
      name: `${fn} ${ln}`,
      email: `${fn.toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g, "")}.com`,
      company,
      phone: `+1 (555) ${String(200 + i).padStart(3, "0")}-${String(2000 + i * 13 % 9000).padStart(4, "0")}`,
      industry: rand(industries),
      mrr: Math.round((500 + rng() * 9500) / 50) * 50,
      owner: rand(owners),
      since: daysAgo(30 + Math.floor(rng() * 400)),
    };
  });

  const stages: DealStage[] = ["lead", "qualified", "proposal", "negotiation", "won", "lost"];
  const deals: Deal[] = Array.from({ length: 22 }).map((_, i) => {
    const stage = stages[i % stages.length];
    const customer = rand(customers).company;
    return {
      id: `D-${3000 + i}`,
      title: `${customer} – ${rand(["Enterprise Plan", "Annual Renewal", "Pilot Program", "Expansion", "Onboarding", "Add-on Seats"])}`,
      customer,
      value: Math.round((5000 + rng() * 95000) / 500) * 500,
      stage,
      owner: rand(owners),
      closeDate: daysAhead(Math.floor(rng() * 60) - 10),
      probability: stage === "won" ? 100 : stage === "lost" ? 0 : Math.floor(rng() * 80) + 10,
    };
  });

  const tasks: Task[] = Array.from({ length: 14 }).map((_, i) => ({
    id: `T-${4000 + i}`,
    title: rand([
      "Follow up on proposal",
      "Send pricing details",
      "Discovery call",
      "Demo walkthrough",
      "Contract review",
      "Quarterly check-in",
      "Renewal discussion",
    ]),
    dueDate: daysAhead(Math.floor(rng() * 14) - 3),
    priority: rand<TaskPriority>(["low", "medium", "high", "medium"]),
    done: rng() < 0.25,
    relatedTo: rand(customers).company,
    type: rand<Task["type"]>(["call", "email", "meeting", "follow-up", "other"]),
  }));

  return { leads, customers, deals, tasks };
}

let state: State = seed();
const listeners = new Set<() => void>();

function emit() { listeners.forEach((l) => l()); }
function subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); }
function getSnapshot() { return state; }

export function useCrm<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

export const crm = {
  addLead(input: Omit<Lead, "id" | "createdAt" | "status"> & { status?: LeadStatus }) {
    const lead: Lead = {
      ...input,
      status: input.status ?? "new",
      id: `L-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    state = { ...state, leads: [lead, ...state.leads] };
    emit();
    return lead;
  },
  updateLead(id: string, patch: Partial<Lead>) {
    state = { ...state, leads: state.leads.map((l) => (l.id === id ? { ...l, ...patch } : l)) };
    emit();
  },
  deleteLead(id: string) {
    state = { ...state, leads: state.leads.filter((l) => l.id !== id) };
    emit();
  },
  convertLead(id: string) {
    const lead = state.leads.find((l) => l.id === id);
    if (!lead) return null;
    const customer: Customer = {
      id: `C-${Date.now()}`,
      name: lead.name,
      email: lead.email,
      company: lead.company,
      phone: lead.phone,
      industry: rand(industries),
      mrr: Math.round(lead.value / 12),
      owner: lead.owner,
      since: new Date().toISOString(),
      convertedFromLeadId: lead.id,
    };
    const deal: Deal = {
      id: `D-${Date.now()}`,
      title: `${lead.company} – New Engagement`,
      customer: lead.company,
      value: lead.value,
      stage: "qualified",
      owner: lead.owner,
      closeDate: daysAhead(30),
      probability: 40,
    };
    state = {
      ...state,
      customers: [customer, ...state.customers],
      deals: [deal, ...state.deals],
      leads: state.leads.filter((l) => l.id !== id),
    };
    emit();
    return { customer, deal };
  },
  addTask(input: Omit<Task, "id" | "done"> & { done?: boolean }) {
    const task: Task = { ...input, done: input.done ?? false, id: `T-${Date.now()}` };
    state = { ...state, tasks: [task, ...state.tasks] };
    emit();
    return task;
  },
  toggleTask(id: string) {
    state = { ...state, tasks: state.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) };
    emit();
  },
  deleteTask(id: string) {
    state = { ...state, tasks: state.tasks.filter((t) => t.id !== id) };
    emit();
  },
  moveDeal(id: string, stage: DealStage) {
    state = {
      ...state,
      deals: state.deals.map((d) =>
        d.id === id
          ? { ...d, stage, probability: stage === "won" ? 100 : stage === "lost" ? 0 : d.probability }
          : d,
      ),
    };
    emit();
  },
  addDeal(input: Omit<Deal, "id">) {
    const deal: Deal = { ...input, id: `D-${Date.now()}` };
    state = { ...state, deals: [deal, ...state.deals] };
    emit();
    return deal;
  },
};

export const formatCurrency = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const initials = (name: string) =>
  name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

export const stageLabels: Record<DealStage, string> = {
  lead: "Lead",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

export const stageOrder: DealStage[] = ["lead", "qualified", "proposal", "negotiation", "won", "lost"];