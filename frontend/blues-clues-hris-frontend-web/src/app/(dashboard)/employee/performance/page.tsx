"use client";

import { useEffect, useState } from "react";
import {
  Target, CheckCircle2, Clock, Medal,
  Plus, Star, Download, FileText, Check, TrendingUp, AlertOctagon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authFetch } from "@/lib/authApi";
import { API_BASE_URL } from "@/lib/api";
import { toast } from "sonner";

// ─── Types ─────────────────────────────────────────────────────────────────

type BSCCategory = "FINANCIAL" | "CUSTOMER" | "INTERNAL" | "LEARNING";

interface Goal {
  id: string;
  category: BSCCategory;
  title: string;
  desc: string;
  progress: number;
  status: string;
  statusColor: string;
  isPending?: boolean;
}

const BSC_CATEGORIES: BSCCategory[] = ["FINANCIAL", "CUSTOMER", "INTERNAL", "LEARNING"];

const CATEGORY_COLORS: Record<BSCCategory, { bg: string; text: string }> = {
  FINANCIAL: { bg: "bg-emerald-50 border border-emerald-200", text: "text-emerald-700" },
  CUSTOMER:  { bg: "bg-blue-50 border border-blue-200",      text: "text-blue-700"    },
  INTERNAL:  { bg: "bg-violet-50 border border-violet-200",  text: "text-violet-700"  },
  LEARNING:  { bg: "bg-amber-50 border border-amber-200",    text: "text-amber-700"   },
};

function statusColor(status: string): string {
  if (status === "ACHIEVED")         return "#10b981";
  if (status === "AT_RISK")          return "#ef4444";
  if (status === "PENDING_APPROVAL") return "#8b5cf6";
  return "#3b82f6";
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function StepNode({ label, num, active, completed }: {
  label: string; num: number; active?: boolean; completed?: boolean;
}) {
  return (
    <div className="flex flex-col items-center w-1/4">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 z-10 text-xs font-bold transition-colors
        ${completed ? "bg-primary border-primary text-white"
        : active    ? "bg-white border-primary text-primary"
        :             "bg-white border-border text-muted-foreground"}`}
      >
        {completed ? <Check className="h-3.5 w-3.5" /> : num}
      </div>
      <span className={`text-[9px] font-bold uppercase tracking-wider text-center mt-2 leading-tight
        ${active ? "text-primary" : "text-muted-foreground"}`}>
        {label}
      </span>
    </div>
  );
}

function GoalCard({ goal, onLogProgress }: { goal: Goal; onLogProgress?: (id: string) => void }) {
  const cat = CATEGORY_COLORS[goal.category] ?? CATEGORY_COLORS["FINANCIAL"];
  const canLog = !goal.isPending && goal.status !== "ACHIEVED";
  return (
    <div className="p-4 bg-muted/20 rounded-xl border border-border hover:border-primary/30 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wide ${cat.bg} ${cat.text}`}>
          {goal.category}
        </span>
        <div className="flex items-center gap-2">
          {canLog && onLogProgress && (
            <button
              onClick={() => onLogProgress(goal.id)}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20 text-[10px] font-bold hover:bg-primary/20 transition-colors"
            >
              <TrendingUp className="h-3 w-3" /> Log Progress
            </button>
          )}
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: goal.statusColor }} />
            <span className="text-[10px] font-bold" style={{ color: goal.statusColor }}>{goal.status}</span>
          </div>
        </div>
      </div>
      <p className="text-sm font-bold text-foreground mb-1">{goal.title}</p>
      <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{goal.desc}</p>
      {goal.isPending ? (
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold italic text-violet-600">Pending Manager Approval</span>
          <span className="text-[10px] text-muted-foreground">Submitted Just Now</span>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${goal.progress}%`, backgroundColor: goal.statusColor }}
            />
          </div>
          <span className="text-xs font-bold text-foreground min-w-[36px] text-right">{goal.progress}%</span>
        </div>
      )}
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function EmployeePerformancePage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [history, setHistory] = useState<{ year: string; score: string; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasAcknowledged, setHasAcknowledged] = useState(false);

  const [pip, setPip] = useState<any | null>(null);
  const [pipUpdateOpen, setPipUpdateOpen] = useState(false);
  const [pipUpdateText, setPipUpdateText] = useState("");
  const [pipMilestone, setPipMilestone] = useState("");

  const [progressOpen, setProgressOpen] = useState(false);
  const [progressGoalId, setProgressGoalId] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState(50);
  const [progressNotes, setProgressNotes] = useState("");

  const [proposeOpen, setProposeOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  // Self-assessment state
  const [selfAssessOpen, setSelfAssessOpen] = useState(false);
  const [selfAssessGoals, setSelfAssessGoals] = useState<{ perf_goals_id: string; title: string; category: string; completed: boolean; self_notes: string }[]>([]);
  const [selfComments, setSelfComments] = useState("");
  const [selfAssessSubmitted, setSelfAssessSubmitted] = useState(false);
  const [selfAssessSubmitting, setSelfAssessSubmitting] = useState(false);

  const [newGoal, setNewGoal] = useState({
    title: "", category: "FINANCIAL" as BSCCategory,
    kpi: "", target: "", deadline: "",
  });

  useEffect(() => {
    authFetch(`${API_BASE_URL}/performance/pip/my`).then(r => r.json()).then(data => {
      if (Array.isArray(data) && data.length > 0) setPip(data[0]);
      else if (!Array.isArray(data) && data && !data.message && !data.error) setPip(data);
    }).catch(() => {});

    Promise.all([
      authFetch(`${API_BASE_URL}/performance/employee/dashboard`).then(r => r.json()),
      authFetch(`${API_BASE_URL}/performance/goals/my`).then(r => r.json()),
      authFetch(`${API_BASE_URL}/performance/evaluations/my`).then(r => r.json()),
      authFetch(`${API_BASE_URL}/performance/evaluations/my/history`).then(r => r.json()),
      authFetch(`${API_BASE_URL}/performance/evaluations/self-assessment/my`).then(r => r.json()).catch(() => null),
    ])
      .then(([dash, goalsData, evalData, histData, selfData]) => {
        setDashboard(dash);
        const goalList = Array.isArray(goalsData) ? goalsData : [];
        setGoals(goalList);
        if (Array.isArray(evalData) && evalData.length > 0) {
          const ev = evalData.find((e: any) => e.review_period === "MID_YEAR") || evalData[0];
          setEvaluation(ev);
          setHasAcknowledged(!!ev?.employee_acknowledged_at);
        }
        setHistory(Array.isArray(histData) ? histData : []);
        if (selfData && !selfData.message && !selfData.error) {
          setSelfAssessSubmitted(selfData.status === "SUBMITTED");
          if (Array.isArray(selfData.goal_results)) {
            setSelfAssessGoals(selfData.goal_results.map((gr: any) => ({
              perf_goals_id: gr.perf_goals_id, title: gr.title || "", category: gr.category || "", completed: gr.completed, self_notes: gr.self_notes || "",
            })));
          }
          setSelfComments(selfData.self_comments || "");
        } else if (goalList.length > 0) {
          setSelfAssessGoals(goalList.map((g: any) => ({ perf_goals_id: g.id, title: g.title, category: g.category, completed: false, self_notes: "" })));
        }
      })
      .catch(() => toast.error("Failed to load performance data"))
      .finally(() => setLoading(false));
  }, []);

  const handleProposeGoal = async () => {
    if (!newGoal.title.trim()) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/performance/goals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newGoal.title,
          category: newGoal.category,
          kpi: newGoal.kpi,
          target: newGoal.target,
          deadline: newGoal.deadline || null,
        }),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.message);
      setGoals(prev => [{
        id: created.id ?? created.perf_goals_id,
        category: (created.category ?? created.bsc_category) as BSCCategory,
        title: created.title ?? created.goal_name,
        desc: created.desc ?? created.kpi_description ?? "",
        progress: created.progress ?? 0,
        status: created.status,
        statusColor: created.statusColor ?? statusColor(created.status),
        isPending: true,
      }, ...prev]);
      setProposeOpen(false);
      setNewGoal({ title: "", category: "FINANCIAL", kpi: "", target: "", deadline: "" });
      toast.success("Goal submitted for approval");
    } catch (err: any) {
      toast.error(err.message || "Failed to propose goal");
    }
  };

  const handleLogProgress = async () => {
    if (!progressGoalId) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/performance/goals/${progressGoalId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress_pct: progressPct, notes: progressNotes }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setGoals(prev => prev.map(g => g.id === progressGoalId ? { ...g, progress: progressPct } : g));
      setProgressOpen(false);
      setProgressNotes("");
      toast.success("Progress logged");
    } catch (err: any) {
      toast.error(err.message || "Failed to log progress");
    }
  };

  const handleSubmitPipUpdate = async () => {
    if (!pip || !pipUpdateText.trim()) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/performance/pip/${pip.perf_pip_id}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress_summary: pipUpdateText, milestone_label: pipMilestone, progress_data: [] }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setPipUpdateOpen(false);
      setPipUpdateText("");
      setPipMilestone("");
      toast.success("PIP update submitted");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit PIP update");
    }
  };

  const handleAcknowledge = async () => {
    if (!evaluation) return;
    try {
      await authFetch(`${API_BASE_URL}/performance/evaluations/${evaluation.perf_eval_id}/acknowledge`, { method: "PATCH" });
      setHasAcknowledged(true);
      setReviewOpen(false);
      toast.success("Review acknowledged");
    } catch {
      toast.error("Failed to acknowledge review");
    }
  };

  const handleSubmitSelfAssessment = async () => {
    if (selfAssessGoals.length === 0) { toast.error("No goals to assess"); return; }
    setSelfAssessSubmitting(true);
    try {
      const res = await authFetch(`${API_BASE_URL}/performance/evaluations/self-assessment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal_results: selfAssessGoals, self_comments: selfComments }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setSelfAssessSubmitted(true);
      setSelfAssessOpen(false);
      toast.success("Year-end self-assessment submitted");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit self-assessment");
    } finally {
      setSelfAssessSubmitting(false);
    }
  };

  const handleDownloadHistory = (h: { year: string; score: string; label: string }) => {
    const csv = ["Year,Cycle,Score,Label,Status", `${h.year},ANNUAL,${h.score},${h.label},PASS`].join("\n");
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })),
      download: `performance_${h.year}.csv`,
    });
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (loading) return <div className="p-10 text-center text-sm text-muted-foreground">Loading performance data...</div>;

  const cycleStage = dashboard?.cycle_stage === "MID_YEAR" ? "Mid-Year Checkpoint"
    : dashboard?.cycle_stage === "YEAR_END" ? "Year-End Review"
    : dashboard?.cycle_stage === "GOAL_SETTING" ? "Goal Setting"
    : (dashboard?.cycle_stage ?? "—");

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-primary via-primary/90 to-blue-600 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <p className="text-[10px] font-bold tracking-widest uppercase text-white/70 mb-1">
              MY PERFORMANCE — FY 2026
            </p>
            <h1 className="text-2xl font-bold mb-2">Welcome back 👋</h1>
            <p className="text-sm text-white/85 leading-relaxed max-w-lg">
              You&apos;re at the mid-year checkpoint. Keep the momentum — check your goals below.
            </p>
          </div>
          <div className="bg-white/10 border border-white/20 rounded-xl px-6 py-4 text-center shrink-0">
            <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest mb-1">OVERALL PROGRESS</p>
            <p className="text-4xl font-bold">{dashboard?.overall_progress_pct ?? 0}%</p>
            <p className="text-[10px] text-white/80 font-semibold mt-1">{cycleStage}</p>
          </div>
        </div>
      </div>

      {/* ── Metrics Row ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Target,       label: "Active Goals",     value: String(dashboard?.active_goals_count ?? goals.length), sub: "BSC categories",  color: "bg-primary/10 text-primary"   },
          { icon: CheckCircle2, label: "Achieved",         value: String(dashboard?.achieved_count ?? 0),                sub: "of this cycle",   color: "bg-green-50 text-green-600"   },
          { icon: Clock,        label: "Days to Year-End", value: String(dashboard?.days_to_year_end ?? 0),              sub: "remaining",       color: "bg-amber-50 text-amber-600"   },
          { icon: Medal,        label: "Mid-Year Rating",  value: `${dashboard?.midyear_rating ?? "—"} / 5`,            sub: "current rating",  color: "bg-violet-50 text-violet-600" },
        ].map(({ icon: Icon, label, value, sub, color }) => (
          <Card key={label} className="p-5 border-border">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg ${color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{label}</p>
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
          </Card>
        ))}
      </div>

      {/* ── Performance Cycle Stepper ────────────────────────── */}
      <Card className="p-6 border-border">
        <p className="text-base font-bold mb-0.5">Performance Cycle — 2026</p>
        <p className="text-xs text-muted-foreground mb-6">Your journey through this year&apos;s review cycle</p>
        <div className="relative">
          <div className="absolute top-3.5 left-[12.5%] right-[12.5%] h-0.5 bg-border" />
          <div className="relative flex justify-between">
            <StepNode label="Goal Setting"    num={1} completed={goals.length > 0} />
            <StepNode label="Mid-Year Review" num={2} completed={hasAcknowledged} active={!!evaluation && !hasAcknowledged} />
            <StepNode label="Year-End Review" num={3} active={hasAcknowledged && !selfAssessSubmitted} completed={selfAssessSubmitted} />
            <StepNode label="Outcomes"        num={4} />
          </div>
        </div>
      </Card>

      {/* ── Year-End Self-Assessment CTA ─────────────────────── */}
      {hasAcknowledged && (
        <Card className={`p-5 border-2 ${selfAssessSubmitted ? "border-green-200 bg-green-50/30" : "border-primary/30 bg-primary/5"}`}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${selfAssessSubmitted ? "bg-green-100" : "bg-primary/10"}`}>
                <CheckCircle2 className={`h-5 w-5 ${selfAssessSubmitted ? "text-green-600" : "text-primary"}`} />
              </div>
              <div>
                <p className="text-sm font-bold">{selfAssessSubmitted ? "Year-End Self-Assessment Submitted" : "Year-End Self-Assessment Ready"}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{selfAssessSubmitted ? "Your assessment has been sent to your manager for review." : "Rate your own achievements against each goal for the year-end evaluation."}</p>
              </div>
            </div>
            {!selfAssessSubmitted && (
              <Button size="sm" className="shrink-0 gap-1.5" onClick={() => setSelfAssessOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Start Assessment
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* ── Main Content Grid ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Goals Dashboard — 2/3 width */}
        <div className="lg:col-span-2">
          <Card className="p-6 border-border">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="text-base font-bold">My Goals Dashboard</p>
                <p className="text-xs text-muted-foreground mt-0.5">Balanced Scorecard — FY 2026</p>
              </div>
              <Button
                variant="outline" size="sm"
                className="gap-1.5 h-8 text-xs"
                onClick={() => setProposeOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" />
                Propose Goal
              </Button>
            </div>
            <div className="space-y-3">
              {goals.length === 0
                ? <p className="text-xs text-muted-foreground text-center py-8">No goals yet. Propose one or ask your manager to assign goals.</p>
                : goals.map(g => (
                  <GoalCard key={g.id} goal={g} onLogProgress={(id) => {
                    setProgressGoalId(id);
                    setProgressPct(g.progress);
                    setProgressOpen(true);
                  }} />
                ))
              }
            </div>
          </Card>
        </div>

        {/* Right Column — 1/3 width */}
        <div className="space-y-4">

          {/* Mid-Year Rating Card */}
          <Card className="p-6 border-border">
            <p className="text-base font-bold">Mid-Year Rating</p>
            <p className="text-xs text-muted-foreground mt-0.5 mb-5">
              {evaluation?.review_by_name ? `Reviewed by ${evaluation.review_by_name}` : "No review yet"}
            </p>
            <div className="flex flex-col items-center py-4 border-b border-border mb-4">
              <div className="text-5xl font-bold">
                {evaluation?.scale_rating ?? "—"}<span className="text-2xl text-muted-foreground font-semibold">/5</span>
              </div>
              <div className="flex gap-1 my-2">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} className={`h-4 w-4 ${s <= (evaluation?.scale_rating ?? 0) ? "fill-amber-400 text-amber-400" : "text-border"}`} />
                ))}
              </div>
              <p className="text-sm font-bold">{evaluation?.rating_status ?? "—"}</p>
              {hasAcknowledged ? (
                <span className="mt-3 px-3 py-1 rounded-md bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wide">
                  ACKNOWLEDGED
                </span>
              ) : (
                <span className="mt-3 px-3 py-1 rounded-md bg-green-50 text-green-700 text-[10px] font-bold uppercase tracking-wide border border-green-200">
                  ON TRACK
                </span>
              )}
            </div>
            <Button
              variant="outline" size="sm"
              className="w-full gap-2 text-xs"
              onClick={() => setReviewOpen(true)}
              disabled={!evaluation}
            >
              <FileText className="h-3.5 w-3.5" />
              View Review Details
            </Button>
          </Card>

          {/* Performance History */}
          <Card className="p-6 border-border">
            <p className="text-base font-bold mb-0.5">Performance History</p>
            <p className="text-xs text-muted-foreground mb-5">Past cycles</p>
            <div className="space-y-4">
              {history.length === 0
                ? <p className="text-xs text-muted-foreground text-center py-4">No past cycles yet</p>
                : history.map(h => (
                  <div key={h.year} className="flex items-center justify-between">
                    <div>
                      <p className="text-base font-bold">{h.year}</p>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">ANNUAL</p>
                    </div>
                    <div className="flex items-center gap-3 flex-1 mx-4">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-primary">
                        <span className="text-white text-sm font-bold">{h.score}</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold">{h.label}</p>
                        <p className="text-[9px] font-bold text-green-600 uppercase tracking-wide">PASS</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadHistory(h)}
                      className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                ))
              }
            </div>
          </Card>
        </div>
      </div>

      {/* ── PIP Section ─────────────────────────────────────── */}
      {pip && (
        <Card className="border-red-200 bg-red-50/30 overflow-hidden">
          <div className="p-6 border-b border-red-200 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg border border-red-200">
                <AlertOctagon className="h-4 w-4 text-red-600" />
              </div>
              <div>
                <p className="text-base font-bold text-red-900">Performance Improvement Plan</p>
                <p className="text-xs text-red-700 mt-0.5">
                  Attempt {pip.attempt_num ?? 1} · Deadline: {pip.deadline ? new Date(pip.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border
                ${pip.pip_status === "In Progress" ? "bg-amber-50 text-amber-700 border-amber-200"
                : pip.pip_status === "Pending Approval" ? "bg-violet-50 text-violet-700 border-violet-200"
                : "bg-green-50 text-green-700 border-green-200"}`}>
                {pip.pip_status}
              </span>
              <Button size="sm" variant="outline" className="border-red-200 text-red-700 hover:bg-red-100"
                onClick={() => setPipUpdateOpen(true)}>
                Submit Update
              </Button>
            </div>
          </div>
          {Array.isArray(pip.pip_goals) && pip.pip_goals.length > 0 && (
            <div className="p-6 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-red-700 mb-3">PIP Goals</p>
              {pip.pip_goals.map((g: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-red-100">
                  <div className={`w-4 h-4 rounded-full border-2 shrink-0 ${g.completed ? "bg-red-500 border-red-500" : "border-red-300"}`} />
                  <p className="text-sm text-foreground">{g.goal ?? g.title ?? g}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* ── Propose Goal Modal ───────────────────────────────── */}
      <Dialog open={proposeOpen} onOpenChange={setProposeOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Propose New Goal</DialogTitle>
            <p className="text-xs text-muted-foreground">Submit for manager review and approval</p>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">Goal Title</label>
              <Input
                placeholder="e.g. Automate Customer Feedback"
                value={newGoal.title}
                onChange={e => setNewGoal({ ...newGoal, title: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">BSC Category</label>
              <div className="flex flex-wrap gap-2">
                {BSC_CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setNewGoal({ ...newGoal, category: cat })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors
                      ${newGoal.category === cat
                        ? "bg-primary text-white border-primary"
                        : "bg-muted text-muted-foreground border-border hover:border-primary/50"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">KPI Description</label>
              <Textarea
                placeholder="How will this be measured? Describe the target state."
                value={newGoal.kpi}
                onChange={e => setNewGoal({ ...newGoal, kpi: e.target.value })}
                className="resize-none h-20"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">Target Value</label>
                <Input
                  placeholder="e.g. 95%"
                  value={newGoal.target}
                  onChange={e => setNewGoal({ ...newGoal, target: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">Deadline</label>
                <Input
                  placeholder="YYYY-MM-DD"
                  value={newGoal.deadline}
                  onChange={e => setNewGoal({ ...newGoal, deadline: e.target.value })}
                />
              </div>
            </div>
            <Button className="w-full" onClick={handleProposeGoal} disabled={!newGoal.title.trim()}>
              Submit for Approval
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Review Details Modal ─────────────────────────────── */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Mid-Year Performance Review</DialogTitle>
            <p className="text-xs text-muted-foreground">FY 2026 • Cycle: Mid-Year</p>
          </DialogHeader>
          <div className="space-y-5 pt-2">
            <div className="bg-muted/20 rounded-xl p-4 border border-border space-y-4">
              <p className="text-xs font-bold uppercase tracking-wide">Goal Checklist</p>
              <div className="space-y-3">
                {(evaluation?.goals_checklist ?? goals.map(g => ({ label: g.title, checked: g.status === "Achieved" }))).map((item: any, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0
                      ${item.checked ? "bg-green-500 border-green-500" : "border-border bg-white"}`}>
                      {item.checked && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <span className={`text-sm font-medium ${item.checked ? "text-foreground" : "text-muted-foreground"}`}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-4">
                <p className="text-xs font-bold uppercase tracking-wide mb-3">Overall Rating</p>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(v => (
                    <div
                      key={v}
                      className={`flex-1 h-11 rounded-xl flex items-center justify-center border text-base font-bold
                        ${v === (evaluation?.scale_rating ?? 0) ? "bg-primary text-white border-primary" : "bg-muted text-muted-foreground border-border"}`}
                    >
                      {v}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide">POOR</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide">MEETS</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide">EXCELLENT</span>
                </div>
              </div>
              <div className="border-t border-border pt-4">
                <div className="flex justify-between mb-4">
                  <div>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide mb-1">REVIEWER</p>
                    <p className="text-sm font-bold">{evaluation?.review_by_name ?? "—"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide mb-1">DATE SIGNED</p>
                    <p className="text-sm font-bold">
                      {evaluation?.countersigned_at ? new Date(evaluation.countersigned_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3 border border-border">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide mb-2">MANAGER COMMENTS</p>
                  <p className="text-xs text-muted-foreground italic leading-relaxed">
                    &ldquo;{evaluation?.perf_comments ?? "No comments yet."}&rdquo;
                  </p>
                </div>
              </div>
            </div>
            {!hasAcknowledged && evaluation && (
              <Button className="w-full" onClick={handleAcknowledge}>
                Acknowledge Review
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Log Progress Modal ───────────────────────────────── */}
      <Dialog open={progressOpen} onOpenChange={setProgressOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Log Goal Progress</DialogTitle>
            <p className="text-xs text-muted-foreground">Update your current progress percentage</p>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">
                Progress — {progressPct}%
              </label>
              <input
                type="range" min={0} max={100} value={progressPct}
                onChange={e => setProgressPct(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                <span>0%</span><span>50%</span><span>100%</span>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">Notes (optional)</label>
              <Textarea
                value={progressNotes}
                onChange={e => setProgressNotes(e.target.value)}
                placeholder="What did you accomplish?"
                className="resize-none h-20"
              />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={handleLogProgress}>Save Progress</Button>
              <Button variant="outline" onClick={() => setProgressOpen(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── PIP Update Modal ─────────────────────────────────── */}
      <Dialog open={pipUpdateOpen} onOpenChange={setPipUpdateOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Submit PIP Progress Update</DialogTitle>
            <p className="text-xs text-muted-foreground">Your manager will review this update</p>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">Milestone Label</label>
              <Input
                value={pipMilestone}
                onChange={e => setPipMilestone(e.target.value)}
                placeholder="e.g. Week 2 Check-in"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">Progress Summary *</label>
              <Textarea
                value={pipUpdateText}
                onChange={e => setPipUpdateText(e.target.value)}
                placeholder="Describe your progress this period..."
                className="resize-none h-24"
              />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={handleSubmitPipUpdate} disabled={!pipUpdateText.trim()}>Submit Update</Button>
              <Button variant="outline" onClick={() => setPipUpdateOpen(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Year-End Self-Assessment Modal ───────────────────── */}
      <Dialog open={selfAssessOpen} onOpenChange={setSelfAssessOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Year-End Self-Assessment</DialogTitle>
            <p className="text-xs text-muted-foreground">Check off each goal you completed, add notes, and submit for manager review</p>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="bg-muted/20 rounded-xl p-4 border border-border">
              <p className="text-xs font-bold uppercase tracking-wide mb-3">Goal Achievement Checklist</p>
              {selfAssessGoals.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">No goals found for this cycle.</p>
              ) : (
                <div className="space-y-4">
                  {selfAssessGoals.map((g, i) => (
                    <div key={g.perf_goals_id} className="space-y-2">
                      <button
                        onClick={() => setSelfAssessGoals(prev => prev.map((x, xi) => xi === i ? { ...x, completed: !x.completed } : x))}
                        className="w-full flex items-start gap-3 text-left"
                      >
                        <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${g.completed ? "bg-primary border-primary" : "border-border bg-white"}`}>
                          {g.completed && <Check className="h-3 w-3 text-white" />}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm font-semibold ${g.completed ? "text-foreground" : "text-muted-foreground"}`}>{g.title}</p>
                          <span className="text-[9px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{g.category}</span>
                        </div>
                      </button>
                      <Textarea
                        placeholder="Self-notes on this goal (optional)..."
                        value={g.self_notes}
                        onChange={e => setSelfAssessGoals(prev => prev.map((x, xi) => xi === i ? { ...x, self_notes: e.target.value } : x))}
                        className="resize-none h-14 text-xs ml-8"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2 block">Overall Self-Comments</label>
              <Textarea
                value={selfComments}
                onChange={e => setSelfComments(e.target.value)}
                placeholder="Summarise your year-end performance in your own words..."
                className="resize-none h-24"
              />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={handleSubmitSelfAssessment} disabled={selfAssessSubmitting || selfAssessGoals.length === 0}>
                {selfAssessSubmitting ? "Submitting..." : "Submit Self-Assessment"}
              </Button>
              <Button variant="outline" onClick={() => setSelfAssessOpen(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
