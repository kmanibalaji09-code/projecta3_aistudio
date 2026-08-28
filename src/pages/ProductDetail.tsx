import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, X, Sparkles, Bot, ShieldCheck, Cpu, ArrowRight } from "lucide-react";
import { Layout } from "../components/Layout";
import { ProductThumb } from "../components/ProductThumb";
import { getProductById, getReviewsForProduct } from "../data/mockData";
import { aiService } from "../services/aiService";
import { createReviewApi, getProductApi, listCasesApi, listReviewsApi, type BackendProduct, type BackendReview } from "../services/apiClient";

const ratingBreakdown = [
  { stars: 5, pct: 72 },
  { stars: 4, pct: 12 },
  { stars: 3, pct: 6 },
  { stars: 2, pct: 5 },
  { stars: 1, pct: 5 },
];

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [backendProduct, setBackendProduct] = useState<BackendProduct | null>(null);
  const [liveReviews, setLiveReviews] = useState<BackendReview[]>([]);

  useEffect(() => {
    if (id) {
      getProductApi(id)
        .then(setBackendProduct)
        .catch(() => {
          const fallback = getProductById(id);
          if (fallback) {
            setBackendProduct({
              id: fallback.id,
              title: fallback.name,
              description: fallback.description,
              category: fallback.category,
              price: fallback.price,
              rating: fallback.rating,
              image_url: fallback.image,
              status: fallback.status as any,
              created_at: fallback.createdAt,
            });
          }
        });

      listReviewsApi().then((items) => {
        const prodId = id.startsWith("PROD-") ? id : `PROD-100${id.replace("prod-", "")}`;
        const matched = items.filter((r) => r.product_id === id || r.product_id === prodId);
        setLiveReviews(matched);
      }).catch(() => undefined);
    }
  }, [id]);

  const fallbackProduct = id ? getProductById(id) : undefined;
  
  const product = backendProduct
    ? {
        id: backendProduct.id,
        name: backendProduct.title,
        description: backendProduct.description,
        category: backendProduct.category,
        price: backendProduct.price,
        image: backendProduct.image_url || fallbackProduct?.image || backendProduct.id,
        features: fallbackProduct?.features?.length ? fallbackProduct.features : [
          "Precision Acoustic / Hardware Architecture",
          "Advanced Digital Signal Processing (DSP)",
          "Over-the-air (OTA) Firmware Telemetry",
          "Sentinel Automated Diagnostic Integration",
          "Fast USB-C / Wireless Charging Ready",
        ],
        status: backendProduct.status,
        createdAt: backendProduct.created_at,
        rating: backendProduct.rating,
        reviewCount: fallbackProduct?.reviewCount || 108,
      }
    : fallbackProduct;

  const mockReviews = id ? getReviewsForProduct(id) : [];

  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!product) {
    return (
      <Layout title="Product not found">
        <p className="text-sm text-ink-500">This product doesn't exist in the demo dataset.</p>
      </Layout>
    );
  }

  const handleSubmit = async () => {
    if (rating === 0 || !text.trim()) return;
    setSubmitting(true);
    // Sentinel AI analyzes review sentiment, detects safety risks, isolates root causes
    try {
      await aiService.analyzeReview(text, rating, product.id);
      const savedReview = await createReviewApi(product.id, rating, text);
      setSubmitted(true);
      if (rating < 3) {
        const cases = await listCasesApi();
        const createdCase = cases.find((item) => item.review_id === savedReview.id);
        if (createdCase) {
          setTimeout(() => navigate(`/cases/${createdCase.id}`), 1200);
        }
      }
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Unable to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title={product.name} subtitle={`Category: ${product.category}`}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Product Visual Card & Details */}
        <div className="card p-6 lg:col-span-1 space-y-4">
          <div className="overflow-hidden rounded-xl border border-ink-100 bg-ink-50 shadow-2xs">
            <ProductThumb
              image={product.image}
              alt={product.name}
              className="h-64 sm:h-72 w-full object-cover"
            />
          </div>

          <div>
            <h2 className="text-xl font-bold text-ink-900 leading-tight">{product.name}</h2>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm">
              <Star size={16} className="fill-warning-500 text-warning-500" />
              <span className="font-bold text-ink-900">{product.rating.toFixed(1)}</span>
              <span className="text-ink-400">({product.reviewCount} customer reviews)</span>
            </div>
          </div>

          <div className="border-t border-ink-100 pt-3">
            <p className="text-2xl font-black text-ink-900">₹{product.price.toLocaleString("en-IN")}</p>
            <p className="mt-2 text-xs leading-relaxed text-ink-600">{product.description}</p>
          </div>

          {/* Features */}
          <div className="border-t border-ink-100 pt-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-500">Core Specifications</p>
            <ul className="space-y-1.5">
              {product.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-ink-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-600 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* AI Sentinel Telemetry Status Box */}
          <div className="rounded-xl border border-accent-100 bg-accent-50/60 p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-accent-900">
              <Cpu size={15} className="text-accent-600" />
              <span>Sentinel Telemetry Active</span>
            </div>
            <p className="text-[11px] leading-relaxed text-accent-950/80">
              Autonomous review sentiment ingestion and root-cause isolation actively protecting this product batch.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="focus-ring w-full rounded-lg bg-accent-600 py-2.5 text-sm font-semibold text-white hover:bg-accent-700 transition-colors shadow-2xs"
            >
              Write a Review
            </button>
            <button className="focus-ring w-full rounded-lg border border-ink-200 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-50 transition-colors">
              Add to Cart
            </button>
          </div>
        </div>

        {/* Right Column: Customer Reviews & AI Feedback Synthesis */}
        <div className="card p-6 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-ink-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-ink-900">Customer Feedback & AI Sentinel Health</h3>
              <p className="text-xs text-ink-500">Autonomous Sentinel analysis monitors for negative sentiment or defect trends.</p>
            </div>
            <span className="rounded-full bg-success-100 px-2.5 py-1 text-xs font-bold text-success-700 flex items-center gap-1">
              <ShieldCheck size={13} />
              <span>Healthy Fleet</span>
            </span>
          </div>

          {/* Rating Breakdown Chart */}
          <div className="rounded-xl bg-ink-50 p-4 space-y-2">
            <p className="text-xs font-bold text-ink-700">Rating Distribution</p>
            <div className="space-y-1.5">
              {ratingBreakdown.map((r) => (
                <div key={r.stars} className="flex items-center gap-3 text-xs text-ink-600">
                  <span className="w-8 font-semibold">{r.stars}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-200">
                    <div className="h-full rounded-full bg-warning-500" style={{ width: `${r.pct}%` }} />
                  </div>
                  <span className="w-8 text-right font-medium text-ink-500">{r.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Review Submission Form */}
          {showForm && (
            <div className="rounded-xl border border-accent-200 bg-accent-50/70 p-5 shadow-xs animate-in fade-in">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-accent-600" />
                  <p className="text-sm font-bold text-ink-900">Share Your Experience</p>
                </div>
                <button onClick={() => setShowForm(false)} className="text-ink-400 hover:text-ink-700">
                  <X size={16} />
                </button>
              </div>

              {submitted ? (
                <div className="rounded-lg bg-white p-4 border border-success-200 text-sm font-medium text-success-700 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <ShieldCheck size={16} />
                    <span>Review Submitted Successfully!</span>
                  </p>
                  <p className="text-xs text-ink-600">
                    {rating < 3
                      ? "Sentinel Agent detected a negative feedback signal and has created an interactive diagnostic case. Redirecting..."
                      : "Thank you for helping us continuously improve our product quality!"}
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-ink-600 mb-1">Your Rating</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="p-1 hover:scale-110 transition-transform"
                          aria-label={`${s} stars`}
                        >
                          <Star
                            size={24}
                            className={s <= rating ? "fill-warning-500 text-warning-500" : "text-ink-300"}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={3}
                    placeholder="Describe your experience with sound quality, battery, comfort, or connectivity..."
                    className="focus-ring w-full rounded-lg border border-ink-200 bg-white p-3 text-sm placeholder:text-ink-400 text-ink-900"
                  />

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-ink-500">
                      Ratings ≤ 2 automatically trigger autonomous Sentinel triage.
                    </span>
                    <button
                      onClick={handleSubmit}
                      disabled={submitting || rating === 0 || !text.trim()}
                      className="focus-ring rounded-lg bg-accent-600 px-4 py-2 text-sm font-semibold text-white hover:bg-accent-700 disabled:opacity-50 transition-colors"
                    >
                      {submitting ? "Analyzing Feedback..." : "Submit Review"}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-ink-900">Verified Reviews ({liveReviews.length + mockReviews.length})</h4>
            
            {/* Live newly created reviews */}
            {liveReviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-ink-200 bg-white p-4 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-ink-900">Customer {r.user_id}</p>
                  <span className="text-[11px] text-ink-400">
                    {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      className={s <= r.rating ? "fill-warning-500 text-warning-500" : "text-ink-200"}
                    />
                  ))}
                </div>
                <p className="text-sm text-ink-800 leading-relaxed">{r.review_text}</p>
                {r.rating <= 2 && (
                  <div className="mt-2 rounded-lg bg-critical-50 p-2.5 border border-critical-100 text-xs text-critical-800 flex items-center justify-between">
                    <span className="font-semibold">AI Sentinel Triage Case Opened</span>
                    <span className="text-[11px] text-critical-600">Investigating Root Cause</span>
                  </div>
                )}
              </div>
            ))}

            {/* Mock Historical Reviews */}
            {mockReviews.map((r) => (
              <div key={r.id} className="border-b border-ink-100 pb-4 last:border-0 space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-ink-900">{r.customerName}</p>
                  <span className="text-[11px] text-ink-400">
                    {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      className={s <= r.rating ? "fill-warning-500 text-warning-500" : "text-ink-200"}
                    />
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-ink-700">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
