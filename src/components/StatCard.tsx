import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  subtext?: string;
}

export function StatCard({
  label,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  subtext,
}: StatCardProps) {
  const changeColors = {
    positive: "text-success-600",
    negative: "text-critical-600",
    neutral: "text-ink-400",
  };

  return (
    <div className="card p-4 sm:p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-ink-500 uppercase tracking-wider">{label}</span>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-50 text-accent-700 border border-accent-100">
          <Icon size={18} />
        </div>
      </div>

      <div className="mt-3">
        <div className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">{value}</div>
        {(change || subtext) && (
          <div className="mt-1 flex items-center gap-1.5 text-xs">
            {change && <span className={`font-semibold ${changeColors[changeType]}`}>{change}</span>}
            {subtext && <span className="text-ink-400">{subtext}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
