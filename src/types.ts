export type Role = "DEVELOPER" | "CUSTOMER";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarInitials: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  features: string[];
  status: "PUBLISHED" | "DRAFT" | "UNPUBLISHED";
  createdAt: string;
  rating: number;
  reviewCount: number;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  sentiment?: "Positive" | "Neutral" | "Negative";
  emotion?: string;
  severity?: "Low" | "Medium" | "High" | "Critical";
  status: "NEW" | "PROCESSED" | "RESOLVED" | "ESCALATED";
  verifiedPurchase?: boolean;
  helpfulCount?: number;
  aiDraftResponse?: string;
  aiResponseStatus?: "NONE" | "DRAFT" | "SENT" | "REJECTED";
}

export interface CaseMessage {
  id: string;
  caseId: string;
  sender: "CUSTOMER" | "AGENT" | "SYSTEM" | "ENGINEER";
  text: string;
  timestamp: string;
  isInternal?: boolean;
  telemetryPayload?: Record<string, unknown>;
}

export interface CustomerCase {
  id: string;
  reviewId: string;
  productId: string;
  customerName: string;
  customerEmail: string;
  issueTitle: string;
  status: "OPEN" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED" | "CLOSED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  createdAt: string;
  updatedAt: string;
  rootCauseCategory?: string;
  telemetryCollected?: Record<string, unknown>;
  messages?: CaseMessage[];
}

export interface EngineeringIssue {
  id: string;
  key: string;
  title: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "IN_REVIEW" | "RESOLVED" | "CLOSED" | "APPROVED" | "REJECTED";
  priority: "P0" | "P1" | "P2" | "P3";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  rootCauseCategory: string;
  relatedProductIds: string[];
  relatedCaseIds: string[];
  confidenceScore: number;
  suggestedFix: string;
  affectedComponent: string;
  estimatedEffort: string;
  tags: string[];
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  patchCodeSnippet?: string;
}

export interface SentinelAnalysis {
  sentiment: "Positive" | "Neutral" | "Negative";
  emotion: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  safetyHazard: boolean;
  rootCauseCategory: string;
  confidenceScore: number;
  extractedSymptoms: string[];
  suggestedAction: string;
}

export interface WorkflowLog {
  id: string;
  agent: string;
  action: string;
  status: "SUCCESS" | "IN_PROGRESS" | "FAILED" | "PENDING";
  timestamp: string;
  details: string;
  metadata?: Record<string, unknown>;
}
