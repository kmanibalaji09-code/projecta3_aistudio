import type { ReactNode } from "react";

export type BadgeTone = "accent" | "success" | "warning" | "critical" | "neutral";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  size?: "sm" | "md";
}

const toneMap: Record<BadgeTone, string> = {
  accent: "bg-accent-50 text-accent-700 border-accent-200",
  success: "bg-success-50 text-success-700 border-success-200",
  warning: "bg-warning-50 text-warning-700 border-warning-200",
  critical: "bg-critical-50 text-critical-700 border-critical-200",
  neutral: "bg-ink-100 text-ink-700 border-ink-200",
};

export function Badge({ children, tone = "neutral", className = "", size = "md" }: BadgeProps) {
  const sizeClasses = size === "sm" ? "px-1.5 py-0.2 text-[10px]" : "px-2 py-0.5 text-xs";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-medium ${toneMap[tone]} ${sizeClasses} ${className}`}
    >
      {children}
    </span>
  );
}

export function severityTone(severity?: string): BadgeTone {
  switch (severity?.toUpperCase()) {
    case "CRITICAL":
      return "critical";
    case "HIGH":
      return "critical";
    case "MEDIUM":
      return "warning";
    case "LOW":
      return "neutral";
    default:
      return "neutral";
  }
}

export function statusTone(status?: string): BadgeTone {
  switch (status?.toUpperCase()) {
    case "OPEN":
    case "NEW":
    case "ACTIVE":
      return "accent";
    case "IN_PROGRESS":
    case "IN_REVIEW":
    case "WAITING_ON_CUSTOMER":
    case "WAITING RESPONSE":
      return "warning";
    case "RESOLVED":
    case "CLOSED":
    case "APPROVED":
    case "SENT":
      return "success";
    case "REJECTED":
    case "ESCALATED":
      return "critical";
    default:
      return "neutral";
  }
}

export function sentimentTone(sentiment?: string): BadgeTone {
  switch (sentiment?.toLowerCase()) {
    case "positive":
      return "success";
    case "neutral":
      return "warning";
    case "negative":
      return "critical";
    default:
      return "neutral";
  }
}

