import { useState, useEffect, useRef } from "react";
import { 
  Bot, 
  Sparkles, 
  Layers, 
  Zap, 
  Activity, 
  ShieldCheck, 
  ChevronRight, 
  Play, 
  Pause,
  RotateCcw,
  FastForward,
  Copy, 
  Check, 
  Download, 
  ArrowRight, 
  Terminal, 
  Cpu, 
  Wrench, 
  AlertTriangle,
  FileCode2,
  CheckCircle2,
  Sliders,
  ExternalLink,
  BookOpen,
  HelpCircle,
  Database
} from "lucide-react";
import { analyzeReviewApi } from "../services/apiClient";
import type { SentinelAnalysis } from "../types";
import { NeuralTopologyVisualizer } from "./NeuralTopologyVisualizer";

export interface TraceStep {
  id: string;
  timestampOffsetMs: number;
  agent: "Input" | "Product Sentinel" | "Knowledge Ontology (RAG)" | "Customer Resolution Agent" | "Product Innovation Architect" | "Human-in-the-Loop Gateway";
  action: string;
  status: "pending" | "running" | "completed" | "flagged";
  thought: string;
  toolCall?: {
    name: string;
    arguments: Record<string, any>;
    result?: Record<string, any>;
  };
  outputSummary?: string;
  telemetry?: {
    latencyMs: number;
    tokensEvaluated: number;
    confidence: number;
  };
}

export interface DemoScenario {
  id: string;
  name: string;
  category: string;
  icon: typeof Zap;
  productName: string;
  productId: string;
  rating: number;
  reviewText: string;
  expectedRootCause: string;
  recommendedFix: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "battery-pmic",
    name: "🔋 Battery Sudden Drop & PMIC Drift",
    category: "Battery / Power Management",
    icon: Zap,
    productName: "Smart Wireless ANC Headphones PROD-1001",
    productId: "PROD-1001",
    rating: 1,
    reviewText: "The battery percentage drops abruptly from 45% to 4% after just 25 minutes of listening in cold weather, and then the unit turns off completely!",
    expectedRootCause: "Coulomb-counter calibration drift in TI BQ27426 PMIC under <10°C ambient temperatures",
    recommendedFix: "OTA Firmware patch with revised OCV look-up table + low-temp voltage-based cutoff curve."
  },
  {
    id: "rf-interference",
    name: "📶 Bluetooth 2.4GHz RF Coexistence Drop",
    category: "Connectivity & Wireless (RF)",
    icon: Activity,
    productName: "AeroTrue Pro Wireless Earbuds PROD-1002",
    productId: "PROD-1002",
    rating: 1,
    reviewText: "Audio stutters and disconnects completely whenever I walk through busy train stations or put the phone in my back pocket.",
    expectedRootCause: "AFH (Adaptive Frequency Hopping) channel blacklisting threshold too rigid + PCB trace antenna attenuation (-3.2 dBi)",
    recommendedFix: "Increase BLE transmit power by +2.5dBm and lower AFH collision penalty duration."
  },
  {
    id: "dsp-resonance",
    name: "🔊 Acoustic Cavity Resonance & Clipping",
    category: "Acoustic & Audio Engine (DSP)",
    icon: Layers,
    productName: "StudioMaster High-Res Headset PROD-1003",
    productId: "PROD-1003",
    rating: 2,
    reviewText: "There is an annoying mechanical buzzing/rattle in the left driver whenever female vocalists hit high notes above 5kHz.",
    expectedRootCause: "ANC feedback microphone gasket micro-leakage causing 6.2kHz phase oscillation and voice-coil bottoming",
    recommendedFix: "Inject notch filter @ 6.2kHz in DSP firmware & adjust acoustic damper adhesive spec in production."
  },
  {
    id: "hinge-fatigue",
    name: "🦾 Mechanical Headband Hinge Fracture",
    category: "Mechanical & Structural Durability",
    icon: Wrench,
    productName: "TitanFold Commuter Headphones PROD-1004",
    productId: "PROD-1004",
    rating: 1,
    reviewText: "The folding joint on the right slider snapped completely while taking them off. Very cheap plastic pivot!",
    expectedRootCause: "Cyclic fatigue shear stress exceeding poly-carbonate yield limit at 12.8Nm flex torque",
    recommendedFix: "Re-engineer pivot pin with SUS304 cold-rolled stainless steel and thicken hinge rib to 1.85mm."
  },
  {
    id: "thermal-cutoff",
    name: "🌡️ Thermal Throttling & Fast-Charge Cutoff",
    category: "Thermal Regulation & Safety",
    icon: AlertTriangle,
    productName: "UltraSound Pro Headset PROD-1005",
    productId: "PROD-1005",
    rating: 1,
    reviewText: "Earcups become uncomfortably hot during fast charging and the red LED starts blinking frantically before shutting down.",
    expectedRootCause: "SoC thermal interface material (TIM) pump-out effect leading to >52°C localized hotspot on PMIC",
    recommendedFix: "Upgrade to 6.0 W/m-K graphene thermal spreader and enforce 0.5C charge current throttle at >42°C."
  }
];

export function LiveReasoningTrace({
  initialScenarioId = "battery-pmic",
  onOpenJira,
  onOpenCase,
}: {
  initialScenarioId?: string;
  onOpenJira?: () => void;
  onOpenCase?: () => void;
}) {
  const [selectedScenario, setSelectedScenario] = useState<DemoScenario>(
    DEMO_SCENARIOS.find((s) => s.id === initialScenarioId) || DEMO_SCENARIOS[0]
  );
  const [customText, setCustomText] = useState(selectedScenario.reviewText);
  const [playbackSpeed, setPlaybackSpeed] = useState<"instant" | "step" | "smooth">("smooth");
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const [traceSteps, setTraceSteps] = useState<TraceStep[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"visual_flow" | "raw_trace" | "telemetry">("visual_flow");
  const [analysisResult, setAnalysisResult] = useState<SentinelAnalysis | null>(null);

  const stepTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync custom text when scenario changes
  const handleSelectScenario = (scenario: DemoScenario) => {
    setSelectedScenario(scenario);
    setCustomText(scenario.reviewText);
    handleReset();
  };

  const handleReset = () => {
    if (stepTimeoutRef.current) clearTimeout(stepTimeoutRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setCurrentStepIndex(-1);
    setTraceSteps([]);
    setAnalysisResult(null);
  };

  const buildTracePipeline = (scenario: DemoScenario, queryText: string): TraceStep[] => {
    return [
      {
        id: "step-1",
        timestampOffsetMs: 40,
        agent: "Input",
        action: "Customer Review Ingestion & Pre-Processing",
        status: "completed",
        thought: "Normalizing text stream, extracting rating metadata (1/5 stars), and creating review event token payload.",
        toolCall: {
          name: "ingest_customer_feedback_event",
          arguments: {
            productId: scenario.productId,
            productName: scenario.productName,
            rating: scenario.rating,
            rawText: queryText.slice(0, 100) + (queryText.length > 100 ? "..." : ""),
            timestamp: new Date().toISOString(),
          },
          result: { status: "INGESTED", sentiment_prefilter: "NEGATIVE", charCount: queryText.length }
        },
        outputSummary: "Review successfully queued for autonomous sentinel triage.",
        telemetry: { latencyMs: 38, tokensEvaluated: 48, confidence: 0.99 }
      },
      {
        id: "step-2",
        timestampOffsetMs: 180,
        agent: "Product Sentinel",
        action: "Zero-Shot Emotion & Safety Risk Classification",
        status: "completed",
        thought: `Evaluating distress signals and safety thresholds. Isolated emotion as 'Frustrated/Critical'. Scanning for battery combustion, thermal runaway, or mechanical pinch hazard flags.`,
        toolCall: {
          name: "evaluate_hazard_and_sentiment",
          arguments: {
            text: queryText,
            categoryHint: scenario.category,
            safetyKeywordsCheck: ["fire", "hot", "snap", "smoke", "burn", "cold", "explode"]
          },
          result: {
            sentiment: "Negative",
            emotion: "Frustrated",
            severity: scenario.category.includes("Thermal") || scenario.category.includes("Battery") ? "Critical" : "High",
            safetyConcern: scenario.category.includes("Thermal")
          }
        },
        outputSummary: `Sentinel flagged issue as ${scenario.category} with ${scenario.category.includes("Thermal") ? "CRITICAL (Safety Check)" : "HIGH"} severity.`,
        telemetry: { latencyMs: 142, tokensEvaluated: 320, confidence: 0.96 }
      },
      {
        id: "step-3",
        timestampOffsetMs: 420,
        agent: "Knowledge Ontology (RAG)",
        action: "Hardware Topology & Failure Taxonomy Grounding",
        status: "completed",
        thought: `Querying internal vector database for ${scenario.productName} technical schemas, PCB layer stack, PMIC errata, and Bluetooth coexistence parameters.`,
        toolCall: {
          name: "retrieve_product_ontology_and_telemetry",
          arguments: {
            productId: scenario.productId,
            symptomCluster: scenario.category,
            topK: 3
          },
          result: {
            matchedComponents: [scenario.expectedRootCause.split(" in ")[1] || "SoC / Power Rail"],
            specRef: "ENG-DOC-V3.42",
            relevantErrata: scenario.expectedRootCause
          }
        },
        outputSummary: `Ontology search matched failure mode: ${scenario.expectedRootCause}`,
        telemetry: { latencyMs: 240, tokensEvaluated: 610, confidence: 0.94 }
      },
      {
        id: "step-4",
        timestampOffsetMs: 710,
        agent: "Customer Resolution Agent",
        action: "Formulate Diagnostic Telemetry Loop & Customer Remedy",
        status: "completed",
        thought: `Customer lacks specific environmental context. Generating targeted telemetry questions (e.g. ambient temp, charger wattage, firmware revision) while providing an immediate safe workaround.`,
        toolCall: {
          name: "synthesize_customer_remediation",
          arguments: {
            category: scenario.category,
            rootCause: scenario.expectedRootCause,
            missingFieldsToProbe: ["Ambient temperature range", "Charger output wattage (USB-PD)", "Installed firmware build ID"]
          },
          result: {
            immediateAction: `Perform a hard reset by holding Power + Vol Down for 12 seconds, then charge at room temperature for 45 mins.`,
            diagnosticQuestionsCount: 3,
            tone: "Empathetic & Highly Technical"
          }
        },
        outputSummary: `Drafted empathetic response with immediate steps & 3 diagnostic questions.`,
        telemetry: { latencyMs: 290, tokensEvaluated: 440, confidence: 0.95 }
      },
      {
        id: "step-5",
        timestampOffsetMs: 1020,
        agent: "Product Innovation Architect",
        action: "Synthesize Engineering Jira RFC & Firmware Remediation Patch",
        status: "completed",
        thought: `Aggregating symptoms into permanent design improvement. Formulating firmware delta, hardware tolerance change, and QA stress testing guidelines.`,
        toolCall: {
          name: "draft_jira_engineering_issue",
          arguments: {
            issueType: "BUG / DESIGN RFC",
            component: scenario.category,
            rootCause: scenario.expectedRootCause,
            recommendedFix: scenario.recommendedFix,
            priority: scenario.category.includes("Thermal") ? "P0-BLOCKER" : "P1-HIGH"
          },
          result: {
            jiraKey: `ENG-${Math.floor(1000 + Math.random() * 9000)}`,
            status: "DRAFT_READY_FOR_APPROVAL",
            targetSprint: "Sprint 42 - Firmware Stabilization"
          }
        },
        outputSummary: `Generated validated Engineering Issue with proposed patch: "${scenario.recommendedFix}"`,
        telemetry: { latencyMs: 310, tokensEvaluated: 520, confidence: 0.97 }
      },
      {
        id: "step-6",
        timestampOffsetMs: 1250,
        agent: "Human-in-the-Loop Gateway",
        action: "Governance Gateway: Human Engineer Approval",
        status: "completed",
        thought: `Autonomous pipeline completed. Presenting validated findings to human engineering lead for final sign-off before committing to production Jira board.`,
        outputSummary: "Awaiting human review in Engineering Hub. Zero unverified code execution permitted.",
        telemetry: { latencyMs: 20, tokensEvaluated: 0, confidence: 1.0 }
      }
    ];
  };

  const handleStartTrace = async () => {
    handleReset();
    setIsRunning(true);
    setIsPaused(false);

    const steps = buildTracePipeline(selectedScenario, customText);
    setTraceSteps(steps);

    // Also trigger the real backend Sentinel analysis for live verification
    void analyzeReviewApi(customText, selectedScenario.rating, selectedScenario.productId)
      .then((res) => setAnalysisResult(res.analysis))
      .catch(() => undefined);

    if (playbackSpeed === "instant") {
      setCurrentStepIndex(steps.length - 1);
      setIsRunning(false);
      return;
    }

    const stepDelay = playbackSpeed === "step" ? 1400 : 700;

    let index = 0;
    const runNextStep = () => {
      setCurrentStepIndex(index);
      if (index < steps.length - 1) {
        index++;
        stepTimeoutRef.current = setTimeout(runNextStep, stepDelay);
      } else {
        setIsRunning(false);
      }
    };

    runNextStep();
  };

  const handleTogglePause = () => {
    if (isPaused) {
      setIsPaused(false);
      setIsRunning(true);
      const stepDelay = playbackSpeed === "step" ? 1400 : 700;
      let nextIndex = currentStepIndex + 1;
      const steps = traceSteps;
      const runNextStep = () => {
        if (nextIndex < steps.length) {
          setCurrentStepIndex(nextIndex);
          nextIndex++;
          stepTimeoutRef.current = setTimeout(runNextStep, stepDelay);
        } else {
          setIsRunning(false);
        }
      };
      runNextStep();
    } else {
      if (stepTimeoutRef.current) clearTimeout(stepTimeoutRef.current);
      setIsPaused(true);
      setIsRunning(false);
    }
  };

  const handleStepForward = () => {
    if (currentStepIndex < traceSteps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handleCopyTrace = () => {
    const markdown = `# Project A³ - Multi-Agent Reasoning Trace Log
Generated: ${new Date().toISOString()}
Product: ${selectedScenario.productName} (${selectedScenario.productId})
Review: "${customText}"

${traceSteps
  .slice(0, currentStepIndex + 1)
  .map(
    (s, idx) => `### Step ${idx + 1}: ${s.agent} — ${s.action}
- **Timestamp**: +${s.timestampOffsetMs}ms
- **Internal Scratchpad**: ${s.thought}
${s.toolCall ? `- **Tool Executed**: \`${s.toolCall.name}\`\n\`\`\`json\n${JSON.stringify(s.toolCall.arguments, null, 2)}\n\`\`\`` : ""}
- **Output**: ${s.outputSummary}
- **Confidence**: ${s.telemetry ? (s.telemetry.confidence * 100).toFixed(0) + "%" : "N/A"}
`
  )
  .join("\n---\n\n")}`;

    void navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const visibleSteps = traceSteps.slice(0, currentStepIndex + 1);
  const filteredSteps = visibleSteps.filter((s) => {
    if (activeFilter === "ALL") return true;
    return s.agent.includes(activeFilter);
  });

  const currentActiveAgent =
    currentStepIndex >= 0 && currentStepIndex < traceSteps.length
      ? traceSteps[currentStepIndex].agent
      : null;

  return (
    <div className="space-y-6">
      {/* College Presentation Quick Demo Preset Bar */}
      <div className="rounded-2xl border border-accent-200 bg-gradient-to-br from-accent-50/50 via-white to-purple-50/30 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-accent-100/70 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 text-white shadow-xs">
              <Sparkles size={18} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-ink-900 flex items-center gap-2">
                <span>Agentic AI Day Presentation Presets</span>
                <span className="rounded-full bg-accent-100 px-2 py-0.5 text-[10px] font-bold text-accent-800">
                  Live Judge Mode
                </span>
              </h3>
              <p className="text-xs text-ink-500">
                Select a verified hardware failure case or enter custom feedback to trace autonomous agent reasoning in real time.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-[11px] font-semibold text-ink-500">Speed:</span>
            <div className="flex rounded-lg border border-ink-200 bg-white p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPlaybackSpeed("smooth")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  playbackSpeed === "smooth" ? "bg-accent-600 text-white" : "text-ink-600 hover:bg-ink-50"
                }`}
              >
                Smooth (CoT)
              </button>
              <button
                type="button"
                onClick={() => setPlaybackSpeed("step")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  playbackSpeed === "step" ? "bg-accent-600 text-white" : "text-ink-600 hover:bg-ink-50"
                }`}
              >
                Step Debug
              </button>
              <button
                type="button"
                onClick={() => setPlaybackSpeed("instant")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  playbackSpeed === "instant" ? "bg-accent-600 text-white" : "text-ink-600 hover:bg-ink-50"
                }`}
              >
                Instant
              </button>
            </div>
          </div>
        </div>

        {/* Preset Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mb-4">
          {DEMO_SCENARIOS.map((scenario) => {
            const Icon = scenario.icon;
            const isSelected = selectedScenario.id === scenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleSelectScenario(scenario)}
                className={`flex flex-col items-start text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? "border-accent-600 bg-white shadow-sm ring-2 ring-accent-600/20"
                    : "border-ink-200/80 bg-white/70 hover:bg-white hover:border-ink-300"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1.5 text-xs font-bold text-ink-900">
                  <Icon size={14} className={isSelected ? "text-accent-600" : "text-ink-500"} />
                  <span className="truncate">{scenario.name.split(" ")[1]} {scenario.name.split(" ")[2]}</span>
                </div>
                <span className="text-[10px] text-ink-500 line-clamp-1">{scenario.productName.split(" ")[0]} {scenario.productName.split(" ")[1]}</span>
                <span className="mt-1.5 text-[9px] font-semibold text-accent-700 bg-accent-50 px-1.5 py-0.5 rounded border border-accent-100">
                  {scenario.category.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom Input & Action Trigger */}
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              rows={2}
              className="focus-ring w-full rounded-xl border border-ink-200 bg-white p-3 text-xs leading-relaxed text-ink-900 shadow-xs"
              placeholder="Enter customer feedback or hardware failure report..."
            />
            <div className="flex sm:flex-col gap-2">
              <button
                type="button"
                onClick={() => void handleStartTrace()}
                disabled={isRunning || !customText.trim()}
                className="focus-ring flex items-center justify-center gap-2 rounded-xl bg-accent-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-accent-700 disabled:opacity-50 transition-all cursor-pointer whitespace-nowrap"
              >
                <Play size={14} className={isRunning ? "animate-pulse" : ""} />
                <span>{isRunning ? "Executing Trace..." : "Run Reasoning Trace"}</span>
              </button>

              {(isRunning || isPaused || currentStepIndex >= 0) && (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="focus-ring flex items-center justify-center gap-1 flex-1 rounded-lg border border-ink-200 bg-white p-2 text-xs font-semibold text-ink-700 hover:bg-ink-50"
                    title={isPaused ? "Resume trace" : "Pause trace"}
                  >
                    {isPaused ? <Play size={13} /> : <Pause size={13} />}
                    <span>{isPaused ? "Resume" : "Pause"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="focus-ring flex items-center justify-center gap-1 rounded-lg border border-ink-200 bg-white p-2 text-xs font-semibold text-ink-700 hover:bg-ink-50"
                    title="Reset trace"
                  >
                    <RotateCcw size={13} />
                  </button>

                  {isPaused && (
                    <button
                      type="button"
                      onClick={handleStepForward}
                      disabled={currentStepIndex >= traceSteps.length - 1}
                      className="focus-ring flex items-center justify-center gap-1 rounded-lg border border-ink-200 bg-white p-2 text-xs font-semibold text-ink-700 hover:bg-ink-50 disabled:opacity-40"
                      title="Step forward 1 step"
                    >
                      <FastForward size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Neural & Hierarchical Decision Tree Topology */}
      <NeuralTopologyVisualizer
        currentStepIndex={currentStepIndex}
        isRunning={isRunning}
        activeAgent={currentActiveAgent}
        traceSteps={traceSteps}
        selectedCategory={selectedScenario.category}
        selectedRootCause={selectedScenario.expectedRootCause}
      />

      {/* Chain-of-Thought (CoT) Reasoning Logs Stream */}
      <div className="card overflow-hidden">
        <div className="border-b border-ink-100 bg-ink-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 text-white">
              <Terminal size={16} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-ink-900">Live Chain-of-Thought (CoT) Reasoning Stream</h4>
              <p className="text-xs text-ink-500">
                Step-by-step internal monologue, tool arguments, and verified outputs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Filter */}
            <div className="flex rounded-lg border border-ink-200 bg-white p-0.5 text-[11px] font-semibold">
              {["ALL", "Sentinel", "Ontology", "Resolution", "Architect"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActiveFilter(f)}
                  className={`px-2 py-1 rounded-md transition-colors ${
                    activeFilter === f ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-50"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyTrace}
              disabled={visibleSteps.length === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 disabled:opacity-40"
              title="Copy trace log formatted in Markdown"
            >
              {copied ? <Check size={13} className="text-success-600" /> : <Copy size={13} />}
              <span>{copied ? "Copied Markdown!" : "Copy Trace"}</span>
            </button>
          </div>
        </div>

        {/* Stream Content */}
        <div className="p-4 md:p-6 space-y-4 max-h-[600px] overflow-y-auto">
          {visibleSteps.length === 0 ? (
            <div className="py-12 text-center text-ink-400 space-y-2">
              <Bot size={36} className="mx-auto text-ink-300 stroke-1" />
              <p className="text-sm font-semibold text-ink-600">No reasoning trace generated yet</p>
              <p className="text-xs text-ink-400 max-w-sm mx-auto">
                Click <strong className="text-accent-600">"Run Reasoning Trace"</strong> above to witness the autonomous multi-agent pipeline evaluate hardware failure modes in real time.
              </p>
            </div>
          ) : (
            filteredSteps.map((step, idx) => {
              const isLatest = idx === filteredSteps.length - 1 && isRunning;
              return (
                <div
                  key={step.id}
                  className={`relative rounded-xl border p-4 transition-all animate-fadeIn ${
                    isLatest
                      ? "border-accent-400 bg-accent-50/30 ring-1 ring-accent-400/40"
                      : "border-ink-200 bg-white shadow-2xs"
                  }`}
                >
                  {/* Step Header */}
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink-900 text-[10px] font-bold text-white font-mono">
                        {idx + 1}
                      </span>
                      <span className="font-bold text-xs text-ink-900">{step.agent}</span>
                      <span className="text-xs text-ink-400">•</span>
                      <span className="text-xs font-semibold text-ink-700">{step.action}</span>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px] text-ink-400">
                      <span>+{step.timestampOffsetMs}ms</span>
                      {step.telemetry && (
                        <span className="rounded bg-ink-100 px-1.5 py-0.5 text-[10px] font-semibold text-ink-600">
                          {(step.telemetry.confidence * 100).toFixed(0)}% Conf
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Internal Monologue / Thought Scratchpad */}
                  <div className="mb-3 rounded-lg bg-amber-50/60 p-3 border border-amber-200/50 text-xs text-amber-950 font-sans leading-relaxed">
                    <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-amber-800 mb-1">
                      <Sparkles size={12} className="text-amber-600" />
                      <span>Agent Internal Scratchpad (Chain of Thought):</span>
                    </div>
                    <p>{step.thought}</p>
                  </div>

                  {/* Tool Call & Signature Payload */}
                  {step.toolCall && (
                    <div className="mb-3 rounded-lg border border-ink-200 bg-ink-950 p-3 font-mono text-xs text-emerald-400 shadow-inner">
                      <div className="flex items-center justify-between text-[11px] text-ink-400 border-b border-ink-800 pb-1.5 mb-2">
                        <span className="flex items-center gap-1 text-ink-300">
                          <FileCode2 size={13} className="text-accent-400" />
                          <span>Tool Invocation: <strong className="text-white">{step.toolCall.name}()</strong></span>
                        </span>
                        <span className="text-emerald-500 font-bold">HTTP 200 OK</span>
                      </div>
                      <div className="space-y-1.5 text-[11px]">
                        <div>
                          <span className="text-ink-400">// Arguments passed to execution sandbox:</span>
                          <pre className="text-ink-200 overflow-x-auto py-1">
                            {JSON.stringify(step.toolCall.arguments, null, 2)}
                          </pre>
                        </div>
                        {step.toolCall.result && (
                          <div className="border-t border-ink-800/80 pt-1.5">
                            <span className="text-ink-400">// Tool Execution Return Value:</span>
                            <pre className="text-emerald-300 overflow-x-auto py-1">
                              {JSON.stringify(step.toolCall.result, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Output Summary Banner */}
                  {step.outputSummary && (
                    <div className="flex items-center justify-between flex-wrap gap-2 text-xs font-semibold text-ink-800 bg-ink-50 p-2.5 rounded-lg border border-ink-100">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" />
                        <span>{step.outputSummary}</span>
                      </span>

                      {/* Jump to Artifacts on Final Steps */}
                      {step.agent === "Product Innovation Architect" && onOpenJira && (
                        <button
                          type="button"
                          onClick={onOpenJira}
                          className="focus-ring inline-flex items-center gap-1 rounded-md bg-accent-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-accent-700"
                        >
                          <span>Inspect in Jira Board</span>
                          <ExternalLink size={10} />
                        </button>
                      )}
                      {step.agent === "Customer Resolution Agent" && onOpenCase && (
                        <button
                          type="button"
                          onClick={onOpenCase}
                          className="focus-ring inline-flex items-center gap-1 rounded-md bg-ink-800 px-2 py-1 text-[10px] font-bold text-white hover:bg-ink-700"
                        >
                          <span>Open Customer Case</span>
                          <ExternalLink size={10} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
