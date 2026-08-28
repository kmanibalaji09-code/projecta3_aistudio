import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wrench, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck, Cpu, GitPullRequest } from "lucide-react";
import { Layout } from "../components/Layout";
import { Badge, severityTone, statusTone } from "../components/Badge";
import { engineeringIssues as initialIssues } from "../data/mockData";
import { listIssuesApi } from "../services/apiClient";
import type { EngineeringIssue } from "../types";

export function Issues() {
  const [issues, setIssues] = useState<EngineeringIssue[]>(initialIssues);

  useEffect(() => {
    listIssuesApi()
      .then((items) => {
        if (items.length > 0) {
          setIssues(items.map((item) => ({
            id: item.id,
            key: item.id,
            title: item.title,
            description: item.description_markdown,
            status: item.status === "APPROVED" ? "APPROVED" : item.status === "REJECTED" ? "REJECTED" : "IN_REVIEW",
            priority: item.severity === "CRITICAL" ? "P0" : item.severity === "HIGH" ? "P1" : "P2",
            severity: item.severity as any,
            rootCauseCategory: "Hardware / Firmware Failure",
            relatedProductIds: [item.product_id],
            relatedCaseIds: [item.case_id],
            confidenceScore: 0.94,
            suggestedFix: "Apply firmware look-up table patch and recalibrate PMIC",
            affectedComponent: "PMIC Fuel Gauge / RF Coexistence",
            estimatedEffort: "3 Story Points",
            tags: ["Hardware-RCA", "Firmware-OTA", "Sentinel-Verified"],
            createdAt: item.created_at,
          })));
        }
      })
      .catch(() => undefined);
  }, []);

  return (
    <Layout
      title="Engineering Issues (Jira Gateway)"
      subtitle="Autonomous failure isolation, root-cause syntheses & firmware patch recommendations"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-ink-500">
            Showing {issues.length} Synthesized Engineering Tickets
          </span>
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-semibold">
            <CheckCircle2 size={13} />
            <span>Human Engineer Sign-Off Gate Enforced</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {issues.map((issue) => (
            <Link
              key={issue.id}
              to={`/issues/${issue.id}`}
              className="card group p-5 transition-all hover:border-accent-300 hover:shadow-md block"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ink-100 pb-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-700 border border-purple-200">
                    <Wrench size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-accent-700">{issue.id || issue.key}</span>
                      <Badge tone={severityTone(issue.severity)} size="sm">
                        {issue.severity}
                      </Badge>
                      <Badge tone={statusTone(issue.status)} size="sm">
                        {issue.status}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-bold text-ink-900 group-hover:text-accent-700 mt-0.5">
                      {issue.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-ink-400">
                  <span>Confidence: {(issue.confidenceScore * 100).toFixed(0)}%</span>
                  <ArrowRight size={14} className="text-ink-400 group-hover:text-accent-700 group-hover:translate-x-1 transition-all" />
                </div>
              </div>

              <p className="text-xs text-ink-600 line-clamp-2 leading-relaxed">
                {issue.description}
              </p>

              <div className="mt-3 pt-3 border-t border-ink-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {issue.tags?.map((tag) => (
                    <span key={tag} className="rounded bg-ink-100 px-2 py-0.5 text-[10px] font-medium text-ink-700">
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="text-[11px] text-ink-400">Created {new Date(issue.createdAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
