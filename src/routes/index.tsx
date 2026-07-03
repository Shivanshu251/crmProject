import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import {
  Briefcase,
  CheckCircle2,
  IndianRupee,
  TrendingUp,
  UserPlus,
  Users,
  ArrowRight,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Bar,
  BarChart,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/crm/PageHeader";
import { KpiCard } from "@/components/crm/KpiCard";
import { UserAvatar } from "@/components/crm/UserAvatar";
import { DealStageBadge, LeadStatusBadge } from "@/components/crm/StatusBadge";
import { useCrm, formatCurrency, stageOrder, stageLabels } from "@/lib/crm-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Pulse CRM" },
      { name: "description", content: "Overview of your pipeline, leads and team performance." },
    ],
  }),
  component: Index,
});

function Index() {
  const { leads, customers, deals, tasks } = useCrm((s) => s);

  const openDeals = deals.filter((d) => d.stage !== "won" && d.stage !== "lost");
  const wonDeals = deals.filter((d) => d.stage === "won");
  const pipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);
  const wonValue = wonDeals.reduce((sum, d) => sum + d.value, 0);
  const newLeads = leads.filter((l) => l.status === "new").length;

  const revenueData = Array.from({ length: 8 }).map((_, i) => ({
    month: ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
    revenue: 32000 + Math.round(Math.sin(i / 1.4) * 12000 + i * 4200),
    target: 40000 + i * 2500,
  }));

  const pipelineData = stageOrder
    .filter((s) => s !== "lost")
    .map((s) => ({
      stage: stageLabels[s],
      value: deals.filter((d) => d.stage === s).reduce((sum, d) => sum + d.value, 0),
    }));

  const recentLeads = leads.slice(0, 5);
  const upcomingTasks = [...tasks]
    .filter((t) => !t.done)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Good morning, Shivanshu"
        description="Here's what's happening across your pipeline today."
        actions={
          <Button asChild size="sm" className="gap-1.5">
            <Link to="/leads"><UserPlus className="h-4 w-4" /> New lead</Link>
          </Button>
        }
      />

      <div className="space-y-6 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Pipeline value" value={formatCurrency(pipelineValue)} delta={12} hint="vs last 30d" icon={Briefcase} />
          <KpiCard label="Closed won" value={formatCurrency(wonValue)} delta={8} hint="this quarter" icon={IndianRupee} />
          <KpiCard label="New leads" value={String(newLeads)} delta={-3} hint="last 7 days" icon={UserPlus} />
          <KpiCard label="Active customers" value={String(customers.length)} delta={5} hint="net new" icon={Users} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle>Revenue trend</CardTitle>
                <CardDescription>Monthly closed-won versus target</CardDescription>
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-success">
                <TrendingUp className="h-3.5 w-3.5" /> +18.2%
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--color-popover)",
                        border: "1px solid var(--color-border)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      formatter={(v: number) => formatCurrency(v)}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="var(--color-chart-1)" strokeWidth={2} fill="url(#rev)" />
                    <Area type="monotone" dataKey="target" stroke="var(--color-muted-foreground)" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pipeline by stage</CardTitle>
              <CardDescription>Open opportunities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pipelineData} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="stage" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--color-popover)",
                        border: "1px solid var(--color-border)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      formatter={(v: number) => formatCurrency(v)}
                    />
                    <Bar dataKey="value" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Recent leads</CardTitle>
                <CardDescription>Newest opportunities entering the funnel</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm" className="gap-1">
                <Link to="/leads">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="px-0">
              <ul className="divide-y divide-border">
                {recentLeads.map((l) => (
                  <li key={l.id} className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-muted/40">
                    <UserAvatar name={l.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{l.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{l.company} · {l.source}</p>
                    </div>
                    <div className="hidden text-right text-sm font-medium sm:block">{formatCurrency(l.value)}</div>
                    <LeadStatusBadge status={l.status} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Upcoming tasks</CardTitle>
                <CardDescription>Next 5 due</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm" className="gap-1">
                <Link to="/tasks"><ArrowRight className="h-3.5 w-3.5" /></Link>
              </Button>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {upcomingTasks.map((t) => (
                  <li key={t.id} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{t.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{t.relatedTo} · {new Date(t.dueDate).toLocaleDateString()}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Top open deals</CardTitle>
            <CardDescription>Prioritised by probability-weighted value</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <ul className="divide-y divide-border">
              {[...openDeals]
                .sort((a, b) => b.value * b.probability - a.value * a.probability)
                .slice(0, 5)
                .map((d) => (
                  <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 py-3 sm:grid-cols-[minmax(0,1.4fr)_120px_minmax(120px,1fr)_auto]">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{d.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{d.owner}</p>
                    </div>
                    <div className="hidden text-sm font-medium sm:block">{formatCurrency(d.value)}</div>
                    <div className="hidden items-center gap-2 sm:flex">
                      <Progress value={d.probability} className="h-1.5" />
                      <span className="text-xs text-muted-foreground">{d.probability}%</span>
                    </div>
                    <DealStageBadge stage={d.stage} />
                  </li>
                ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
