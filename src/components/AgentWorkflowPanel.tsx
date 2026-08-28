import { CheckCircle2, ArrowRight, ShieldAlert, Wrench, Bot, Cpu } from "lucide-react";

interface AgentWorkflowPanelProps {
  hasIssue?: boolean;
}

export function AgentWorkflowPanel({ hasIssue = false }: AgentWorkflowPanelProps) {
  const steps = [
    {
      agent: "Product Sentinel",
      icon: ShieldAlert,
      role: "Continuous Review Ingestion & Safety Triage",
      desc: "Ingests negative customer reviews, scores emotion, and assesses hardware/battery hazard risks.",
      status: "Completed",
      color: "text-amber-600 bg-amber-50 border-amber-200",
    },
    {
      agent: "Customer Resolution Agent",
      icon: Bot,
      role: "Active Dialogue & Telemetry Gathering",
      desc: "Engages customer to isolate symptoms, collect firmware logs, and attempt client-side mitigations.",
      status: "Active",
      color: "text-blue-600 bg-blue-50 border-blue-200",
    },
    {
      agent: "Innovation Architect",
      icon: Wrench,
      role: "Failure Cluster Synthesis & Jira RFC",
      desc: "Groups recurring hardware failures, writes engineering root cause analysis, and drafts Jira bug tickets.",
      status: hasIssue ? "Action Required" : "Active",
      color: "text-purple-600 bg-purple-50 border-purple-200",
    },
    {
      agent: "Human-in-the-Loop",
      icon: CheckCircle2,
      role: "Engineer Verification & Sign-Off",
      desc: "Lead hardware/firmware engineer approves Jira tickets and commits suggested patches to production.",
      status: "Gated",
      color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={step.agent}
              className="relative flex flex-col justify-between rounded-xl border border-ink-200 bg-white p-4.5 shadow-2xs hover:border-accent-300 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${step.color}`}>
                    <Icon size={18} />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-ink-400 bg-ink-100 px-2 py-0.5 rounded">
                    0{idx + 1}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-ink-900">{step.agent}</h4>
                <p className="text-xs font-semibold text-accent-700 mt-0.5">{step.role}</p>
                <p className="text-xs text-ink-500 leading-relaxed mt-2">{step.desc}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-ink-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink-600">Runtime Status</span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    step.status === "Action Required"
                      ? "text-critical-600 animate-pulse"
                      : step.status === "Active"
                      ? "text-accent-600"
                      : step.status === "Completed"
                      ? "text-emerald-600"
                      : "text-ink-500"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {step.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
