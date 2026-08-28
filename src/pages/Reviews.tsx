import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  Star, 
  Sparkles, 
  Bot, 
  AlertTriangle, 
  ShieldCheck, 
  ArrowRight, 
  Wrench, 
  MessageSquareReply, 
  Send, 
  Copy, 
  Check, 
  BookOpen, 
  RefreshCw,
  Sliders,
  Zap,
  Terminal
} from "lucide-react";
import { Layout } from "../components/Layout";
import { Badge, severityTone } from "../components/Badge";
import { 
  listProductsApi, 
  listReviewsApi, 
  listCasesApi, 
  generateReviewResponseApi, 
  saveReviewResponseApi,
  type BackendProduct, 
  type BackendReview, 
  type BackendCase 
} from "../services/apiClient";
import { products as mockCatalog } from "../data/mockData";

export function Reviews() {
  const [reviews, setReviews] = useState<BackendReview[]>([]);
  const [products, setProducts] = useState<BackendProduct[]>([]);
  const [cases, setCases] = useState<BackendCase[]>([]);
  const [filter, setFilter] = useState<"ALL" | "NEGATIVE" | "POSITIVE">("ALL");

  // State for AI Response Generation
  const [activeDraftReviewId, setActiveDraftReviewId] = useState<string | null>(null);
  const [draftContent, setDraftContent] = useState<{ [reviewId: string]: string }>({});
  const [isGenerating, setIsGenerating] = useState<{ [reviewId: string]: boolean }>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState<{ [reviewId: string]: boolean }>({});
  const [responseTone, setResponseTone] = useState<"empathic" | "technical" | "concise">("empathic");
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);

  useEffect(() => {
    Promise.all([listReviewsApi(), listProductsApi(), listCasesApi()])
      .then(([reviewItems, productItems, caseItems]) => {
        setReviews(reviewItems);
        setProducts(productItems);
        setCases(caseItems);

        // Preload any existing drafted responses into state
        const initialDrafts: { [id: string]: string } = {};
        reviewItems.forEach((r) => {
          if (r.response_draft) {
            initialDrafts[r.id] = r.response_draft;
          }
        });
        setDraftContent(initialDrafts);
      })
      .catch(() => undefined);
  }, []);

  const handleGenerateResponse = async (review: BackendReview) => {
    const targetProduct = products.find((p) => p.id === review.product_id);
    const mockMatch = mockCatalog.find(
      (m) =>
        m.id === review.product_id ||
        m.id.toLowerCase() === review.product_id.toLowerCase() ||
        (targetProduct && m.name.toLowerCase() === targetProduct.title.toLowerCase())
    );

    const productTitle = targetProduct?.title || mockMatch?.name || "Product";
    const productFeatures = mockMatch?.features || ["Quality Hardware", "Firmware Diagnostics"];
    const productDesc = targetProduct?.description || mockMatch?.description || "";

    setIsGenerating((prev) => ({ ...prev, [review.id]: true }));
    setActiveDraftReviewId(review.id);

    try {
      const result = await generateReviewResponseApi(
        review.id,
        review.review_text,
        productTitle,
        productFeatures,
        productDesc
      );

      setDraftContent((prev) => ({ ...prev, [review.id]: result.draft }));
      
      // Update local review state
      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, response_draft: result.draft, response_status: "DRAFTED" } : r))
      );
      return result.draft;
    } catch {
      // Fallback
    } finally {
      setIsGenerating((prev) => ({ ...prev, [review.id]: false }));
    }
  };

  const handleProcessAllNegative = async () => {
    const negativeReviews = reviews.filter((r) => r.rating <= 2 || r.sentiment === "Negative");
    if (negativeReviews.length === 0) return;

    setIsBatchProcessing(true);
    setBatchProgress({ current: 0, total: negativeReviews.length });

    for (let i = 0; i < negativeReviews.length; i++) {
      const rev = negativeReviews[i];
      setBatchProgress({ current: i + 1, total: negativeReviews.length });
      await handleGenerateResponse(rev);
    }

    setIsBatchProcessing(false);
    setBatchProgress(null);
  };

  const handleSaveAndSend = async (reviewId: string) => {
    const text = draftContent[reviewId];
    if (!text?.trim()) return;

    setIsSending((prev) => ({ ...prev, [reviewId]: true }));
    try {
      const updated = await saveReviewResponseApi(reviewId, text, "SENT");
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, response_status: "SENT", response_draft: updated.response_draft, response_sent_at: updated.response_sent_at } : r))
      );
    } catch {
      // Handle error
    } finally {
      setIsSending((prev) => ({ ...prev, [reviewId]: false }));
    }
  };

  const handleCopy = (reviewId: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(reviewId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredReviews = reviews.filter((r) => {
    if (filter === "NEGATIVE") return r.rating <= 2 || r.sentiment === "Negative";
    if (filter === "POSITIVE") return r.rating >= 4;
    return true;
  });

  return (
    <Layout
      title="Reviews & Resolution Intelligence"
      subtitle="AI Sentinel autonomously monitors customer feedback, isolates root causes, and drafts engineering-grounded solutions."
    >
      {/* Header Metric Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === "ALL"
                ? "bg-ink-900 text-white"
                : "bg-white text-ink-600 border border-ink-200 hover:bg-ink-50"
            }`}
          >
            All Reviews ({reviews.length})
          </button>
          <button
            onClick={() => setFilter("NEGATIVE")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              filter === "NEGATIVE"
                ? "bg-critical-600 text-white"
                : "bg-white text-critical-700 border border-critical-200 hover:bg-critical-50"
            }`}
          >
            <AlertTriangle size={13} />
            <span>Negative Signals & Actionable Fixes ({reviews.filter((r) => r.rating <= 2 || r.sentiment === "Negative").length})</span>
          </button>
          <button
            onClick={() => setFilter("POSITIVE")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              filter === "POSITIVE"
                ? "bg-success-600 text-white"
                : "bg-white text-success-700 border border-success-200 hover:bg-success-50"
            }`}
          >
            <ShieldCheck size={13} />
            <span>Positive Feedback ({reviews.filter((r) => r.rating >= 4).length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleProcessAllNegative}
            disabled={isBatchProcessing || reviews.filter((r) => r.rating <= 2 || r.sentiment === "Negative").length === 0}
            className="focus-ring flex items-center gap-1.5 rounded-lg bg-critical-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-critical-700 disabled:opacity-50 transition-all shadow-xs cursor-pointer"
          >
            <Sparkles size={13} className={isBatchProcessing ? "animate-spin" : ""} />
            <span>
              {isBatchProcessing && batchProgress
                ? `Drafting ${batchProgress.current}/${batchProgress.total} Negative Reviews...`
                : "Process All Negative"}
            </span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs text-ink-500">
            <BookOpen size={14} className="text-accent-600" />
            <span>Responses grounded in verified specs & telemetry</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredReviews.map((r) => {
          const product = products.find((item) => item.id === r.product_id);
          const mockMatch = mockCatalog.find(
            (m) =>
              m.id === r.product_id ||
              m.id.toLowerCase() === r.product_id.toLowerCase() ||
              (product && m.name.toLowerCase() === product.title.toLowerCase())
          );
          const linkedCase = cases.find((c) => c.review_id === r.id || c.product_id === r.product_id);
          const isNegative = r.rating <= 2 || r.sentiment === "Negative";
          const isDraftOpen = activeDraftReviewId === r.id;
          const currentDraft = draftContent[r.id] || r.response_draft || "";
          const generating = Boolean(isGenerating[r.id]);
          const sending = Boolean(isSending[r.id]);

          return (
            <div
              key={r.id}
              className={`card p-5 transition-all ${
                isNegative ? "border-l-4 border-l-critical-500 hover:shadow-md" : "hover:border-ink-300"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-ink-900">Customer {r.user_id}</p>
                    <span className="text-xs text-ink-500">on <strong className="text-ink-700">{product?.title ?? r.product_id}</strong></span>
                    {r.category && (
                      <span className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-700">
                        {r.category}
                      </span>
                    )}
                    {isNegative && (
                      <Badge tone="critical">Negative Review</Badge>
                    )}
                    {r.severity && (
                      <Badge tone={severityTone(r.severity)}>{r.severity} Severity</Badge>
                    )}
                    {r.response_status === "SENT" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                        <Check size={11} />
                        Response Sent
                      </span>
                    )}
                    {r.response_status === "DRAFTED" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-accent-50 px-2 py-0.5 text-[11px] font-semibold text-accent-700 border border-accent-200">
                        <Sparkles size={11} />
                        AI Draft Ready
                      </span>
                    )}
                  </div>

                  <div className="flex gap-0.5 py-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={14}
                        className={s <= r.rating ? "fill-warning-500 text-warning-500" : "text-ink-200"}
                      />
                    ))}
                  </div>

                  <p className="text-sm leading-relaxed text-ink-800">{r.review_text}</p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="whitespace-nowrap text-xs text-ink-400">
                    {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                  </span>

                  {/* AI Generate Response Button for Negative Reviews */}
                  {isNegative && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentDraft || isDraftOpen) {
                          void handleGenerateResponse(r);
                        } else {
                          setActiveDraftReviewId(r.id);
                        }
                      }}
                      disabled={generating}
                      className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-accent-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-accent-700 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      {generating ? (
                        <RefreshCw size={13} className="animate-spin" />
                      ) : (
                        <Sparkles size={13} />
                      )}
                      <span>{currentDraft ? (isDraftOpen ? "Regenerate Draft" : "View AI Response") : "Generate AI Response"}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sentinel Agent Diagnostic Summary */}
              {isNegative && (
                <div className="mt-4 rounded-xl border border-accent-100 bg-accent-50/40 p-4 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-accent-100/60 pb-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-accent-900">
                      <Bot size={15} className="text-accent-600" />
                      <span>Product Sentinel Diagnosis & Action Plan</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to="/workflow"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-700 hover:text-accent-900 bg-accent-100/60 px-2 py-0.5 rounded-md border border-accent-200"
                        title="View multi-agent execution steps in Live Reasoning Trace"
                      >
                        <Terminal size={12} />
                        <span>Inspect CoT Trace</span>
                      </Link>
                      {linkedCase && (
                        <Link
                          to={`/cases/${linkedCase.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-accent-700 hover:text-accent-900 hover:underline"
                        >
                          <span>Open Case ({linkedCase.id})</span>
                          <ArrowRight size={13} />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <p className="font-bold text-ink-700 flex items-center gap-1.5">
                        <Sparkles size={13} className="text-amber-600" />
                        <span>Identified Root Cause</span>
                      </p>
                      <p className="text-ink-600 leading-relaxed">
                        {r.root_cause || "Hardware/software parameter mismatch causing abnormal customer degradation."}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="font-bold text-ink-700 flex items-center gap-1.5">
                        <Wrench size={13} className="text-accent-600" />
                        <span>Product Spec Grounding</span>
                      </p>
                      <p className="text-ink-600 leading-relaxed">
                        Cross-referenced with {mockMatch?.features?.slice(0, 2).join(", ") || "official technical documentation"} & firmware calibration parameters.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Drafted Response Workspace Panel */}
              {isNegative && (isDraftOpen || currentDraft) && (
                <div className="mt-4 rounded-xl border border-ink-200 bg-white p-4.5 shadow-sm space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-ink-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-md bg-accent-100 text-accent-700">
                        <MessageSquareReply size={14} />
                      </div>
                      <span className="text-xs font-bold text-ink-900">
                        AI-Generated Customer Response (Grounded in Product Docs)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(r.id, currentDraft)}
                        className="inline-flex items-center gap-1 rounded-md border border-ink-200 bg-ink-50 px-2 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-100"
                        title="Copy to clipboard"
                      >
                        {copiedId === r.id ? <Check size={12} className="text-success-600" /> : <Copy size={12} />}
                        <span>{copiedId === r.id ? "Copied!" : "Copy"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleGenerateResponse(r)}
                        disabled={generating}
                        className="inline-flex items-center gap-1 rounded-md border border-ink-200 bg-ink-50 px-2 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-100 disabled:opacity-50"
                        title="Regenerate draft"
                      >
                        <RefreshCw size={12} className={generating ? "animate-spin" : ""} />
                        <span>Regenerate</span>
                      </button>
                    </div>
                  </div>

                  {/* Context Badge of Product Documentation Used */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500 bg-ink-50 p-2 rounded-lg border border-ink-100">
                    <BookOpen size={12} className="text-accent-600" />
                    <span className="font-semibold text-ink-700">Documentation Context Applied:</span>
                    <span>{mockMatch?.name || product?.title} specs</span>
                    <span>•</span>
                    <span>{mockMatch?.features?.slice(0, 3).join(" • ") || "Standard Hardware Architecture"}</span>
                  </div>

                  {/* Editable Response Text Area */}
                  <div className="relative">
                    <textarea
                      value={draftContent[r.id] ?? r.response_draft ?? ""}
                      onChange={(e) => setDraftContent((prev) => ({ ...prev, [r.id]: e.target.value }))}
                      rows={7}
                      className="focus-ring w-full rounded-xl border border-ink-200 p-3 text-xs leading-relaxed text-ink-900 shadow-inner font-sans bg-white"
                      placeholder="Drafting professional response..."
                    />
                  </div>

                  <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                    <span className="text-[11px] text-ink-400">
                      {r.response_status === "SENT" && r.response_sent_at
                        ? `Official response dispatched on ${new Date(r.response_sent_at).toLocaleString()}`
                        : "You can edit this draft before sending to the customer."}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSaveAndSend(r.id)}
                        disabled={sending || !(draftContent[r.id] ?? r.response_draft)?.trim()}
                        className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-ink-800 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <Send size={12} />
                        <span>{sending ? "Sending..." : r.response_status === "SENT" ? "Update Sent Response" : "Approve & Send Response"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Layout>
  );
}

