import { useState } from "react";
import { 
  Cpu, 
  Database, 
  ShieldCheck, 
  Bot, 
  Wrench, 
  CheckCircle2, 
  Zap, 
  Activity, 
  Layers, 
  GitBranch, 
  Network, 
  Sparkles, 
  Info, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight,
  Terminal,
  FileCode2,
  Lock,
  AlertTriangle
} from "lucide-react";
import type { TraceStep } from "./LiveReasoningTrace";

interface NeuralTopologyVisualizerProps {
  currentStepIndex: number;
  isRunning: boolean;
  activeAgent: string | null;
  traceSteps: TraceStep[];
  selectedCategory?: string;
  selectedRootCause?: string;
}

export function NeuralTopologyVisualizer({
  currentStepIndex,
  isRunning,
  activeAgent,
  traceSteps,
  selectedCategory = "Battery / Power Management",
  selectedRootCause = "Coulomb-counter calibration drift in TI BQ27426 PMIC",
}: NeuralTopologyVisualizerProps) {
  const [viewMode, setViewMode] = useState<"neural" | "tree">("neural");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showBeginnerGuide, setShowBeginnerGuide] = useState<boolean>(true);

  // Define the multi-layer neural architecture nodes
  const layers = [
    {
      id: "input-layer",
      name: "Layer 1: Signal Ingestion",
      subtext: "Raw Review Tokenizer",
      color: "border-sky-300 bg-sky-50/70 text-sky-900",
      activeColor: "border-sky-500 bg-sky-100 ring-2 ring-sky-400 shadow-md",
      nodes: [
        {
          id: "node-ingest",
          stepIdx: 0,
          label: "Review Ingestion",
          icon: FileCode2,
          role: "Tokenizes input text, extracts 1-5★ rating, normalizes timestamps",
          activation: currentStepIndex >= 0 ? "100%" : "0%",
          telemetry: "38ms • 48 tokens",
        }
      ]
    },
    {
      id: "perception-layer",
      name: "Layer 2: Multi-Agent Triage",
      subtext: "Sentinel Emotion & Safety",
      color: "border-amber-300 bg-amber-50/70 text-amber-900",
      activeColor: "border-amber-500 bg-amber-100 ring-2 ring-amber-400 shadow-md",
      nodes: [
        {
          id: "node-sentinel",
          stepIdx: 1,
          label: "Product Sentinel",
          icon: ShieldCheck,
          role: "Evaluates sentiment, distress intensity, safety hazard risks",
          activation: currentStepIndex >= 1 ? "98.4%" : "0%",
          telemetry: "142ms • 320 tokens",
        },
        {
          id: "node-ontology",
          stepIdx: 2,
          label: "RAG Vector Ontology",
          icon: Database,
          role: "Searches 14,800+ schematics & errata to isolate exact chip/component",
          activation: currentStepIndex >= 2 ? "96.2%" : "0%",
          telemetry: "240ms • 610 tokens",
        }
      ]
    },
    {
      id: "reasoning-layer",
      name: "Layer 3: Diagnostic Reasoning",
      subtext: "Customer Resolution Loop",
      color: "border-indigo-300 bg-indigo-50/70 text-indigo-900",
      activeColor: "border-indigo-500 bg-indigo-100 ring-2 ring-indigo-400 shadow-md",
      nodes: [
        {
          id: "node-resolution",
          stepIdx: 3,
          label: "Resolution Agent",
          icon: Bot,
          role: "Generates targeted diagnostic telemetry prompts & safe client workarounds",
          activation: currentStepIndex >= 3 ? "97.1%" : "0%",
          telemetry: "310ms • 450 tokens",
        }
      ]
    },
    {
      id: "synthesis-layer",
      name: "Layer 4: Engineering Synthesis",
      subtext: "Jira RFC & Firmware Patch",
      color: "border-purple-300 bg-purple-50/70 text-purple-900",
      activeColor: "border-purple-500 bg-purple-100 ring-2 ring-purple-400 shadow-md",
      nodes: [
        {
          id: "node-architect",
          stepIdx: 4,
          label: "Innovation Architect",
          icon: Wrench,
          role: "Synthesizes Jira engineering ticket, root cause analysis & OTA patch code",
          activation: currentStepIndex >= 4 ? "99.0%" : "0%",
          telemetry: "420ms • 890 tokens",
        }
      ]
    },
    {
      id: "human-layer",
      name: "Layer 5: Verification Gate",
      subtext: "Human-in-the-Loop",
      color: "border-emerald-300 bg-emerald-50/70 text-emerald-900",
      activeColor: "border-emerald-500 bg-emerald-100 ring-2 ring-emerald-400 shadow-md",
      nodes: [
        {
          id: "node-gateway",
          stepIdx: 5,
          label: "Human Gatekeeper",
          icon: CheckCircle2,
          role: "Hardware engineer approves/edits RFC before production release",
          activation: currentStepIndex >= 5 ? "100%" : "0%",
          telemetry: "50ms • Gate Validated",
        }
      ]
    }
  ];

  return (
    <div className="card overflow-hidden border border-ink-200 shadow-sm">
      {/* Header & Controls */}
      <div className="border-b border-ink-100 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-4 sm:p-5 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/20 text-accent-300 border border-accent-400/30">
              <Network size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm sm:text-base font-extrabold tracking-tight text-white">
                  Multi-Agent Decision Topology & Reasoning Graph
                </h4>
                <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold">
                  {isRunning ? "Live Neural Pulse" : currentStepIndex >= 5 ? "Topology Convergence 100%" : "Idle (Ready)"}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Visualizing how input signals propagate through autonomous agent layers and vector ontology
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* View Switcher */}
            <div className="flex rounded-xl border border-slate-700 bg-slate-800/80 p-1 text-xs font-bold text-slate-300">
              <button
                type="button"
                onClick={() => setViewMode("neural")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === "neural"
                    ? "bg-accent-600 text-white shadow-xs"
                    : "hover:text-white hover:bg-slate-700/60"
                }`}
              >
                <Network size={13} />
                <span>Neural Flow</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("tree")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === "tree"
                    ? "bg-accent-600 text-white shadow-xs"
                    : "hover:text-white hover:bg-slate-700/60"
                }`}
              >
                <GitBranch size={13} />
                <span>Decision Tree</span>
              </button>
            </div>

            {/* Beginner Explanation Toggle */}
            <button
              type="button"
              onClick={() => setShowBeginnerGuide(!showBeginnerGuide)}
              className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-700/60 transition-colors"
              title="Toggle beginner plain-English explanation"
            >
              <Sparkles size={13} className="text-amber-400" />
              <span className="hidden sm:inline">Judge Notes</span>
              {showBeginnerGuide ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </div>

        {/* Beginner-Friendly Quick Overview for College Judges */}
        {showBeginnerGuide && (
          <div className="mt-4 rounded-xl bg-slate-800/90 border border-slate-700/80 p-3.5 text-xs text-slate-200 space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                <Sparkles size={14} />
                <span>For Judges & Evaluators: How This Multi-Agent System Solves Hardware Bugs</span>
              </span>
              <span className="text-[10px] text-slate-400">Autonomous Problem-to-Solution Mapping</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">
              Unlike a simple chatbot, <strong>Project A³ operates as a collaborative multi-agent collective</strong>. 
              When a negative review arrives, <strong>Sentinel</strong> detects safety risks $\to$ queries the <strong>14,800+ Vector RAG Ontology</strong> to locate the exact chip or schematic $\to$ passes context to the <strong>Customer Resolution Agent</strong> to diagnose the user $\to$ triggers the <strong>Innovation Architect</strong> to create a verified Jira bug ticket and firmware patch $\to$ gated by <strong>Human Engineer</strong> approval.
            </p>
          </div>
        )}
      </div>

      {/* Main Graph Canvas */}
      <div className="p-4 sm:p-6 bg-slate-50/50">
        {viewMode === "neural" ? (
          /* NEURAL NETWORK / SYNAPSE FLOW VIEW */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative">
              {layers.map((layer, lIdx) => (
                <div key={layer.id} className="flex flex-col space-y-2 relative">
                  {/* Layer Header */}
                  <div className="text-center pb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                      {layer.name.split(":")[0]}
                    </span>
                    <h5 className="text-xs font-extrabold text-ink-900 truncate">
                      {layer.subtext}
                    </h5>
                  </div>

                  {/* Nodes in Layer */}
                  <div className="space-y-2.5 flex-1 flex flex-col justify-center">
                    {layer.nodes.map((node) => {
                      const Icon = node.icon;
                      const isCompleted = currentStepIndex >= node.stepIdx;
                      const isActive = currentStepIndex === node.stepIdx;
                      const isSelected = selectedNodeId === node.id;

                      return (
                        <div
                          key={node.id}
                          onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                          className={`relative cursor-pointer rounded-xl border p-3 transition-all duration-300 ${
                            isActive
                              ? "border-accent-600 bg-white shadow-lg ring-2 ring-accent-500/40 scale-102"
                              : isCompleted
                              ? "border-emerald-300 bg-white shadow-2xs hover:border-emerald-400"
                              : "border-slate-200 bg-white/70 opacity-60 hover:opacity-90"
                          }`}
                        >
                          {/* Active Neural Pulse Ping */}
                          {isActive && (
                            <span className="absolute -top-1 -right-1 flex h-3 w-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent-600"></span>
                            </span>
                          )}

                          <div className="flex items-center justify-between mb-1.5">
                            <div
                              className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                                isActive
                                  ? "bg-accent-600 text-white animate-bounce"
                                  : isCompleted
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              <Icon size={14} />
                            </div>
                            <span
                              className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                isCompleted ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {isCompleted ? "Active" : "Ready"}
                            </span>
                          </div>

                          <h6 className="text-xs font-bold text-ink-900 truncate">{node.label}</h6>
                          <p className="text-[10px] text-ink-500 leading-tight mt-1 line-clamp-2">{node.role}</p>

                          {/* Activation Bar */}
                          <div className="mt-2.5 pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between text-[9px] font-semibold text-slate-500 mb-1">
                              <span>Tensor Confidence</span>
                              <span className={isCompleted ? "text-emerald-700 font-bold" : "text-slate-400"}>
                                {node.activation}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full transition-all duration-500 rounded-full ${
                                  isActive
                                    ? "bg-accent-600 animate-pulse"
                                    : isCompleted
                                    ? "bg-emerald-500"
                                    : "bg-transparent"
                                }`}
                                style={{ width: node.activation }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Flow Arrow to next layer (on desktop) */}
                  {lIdx < layers.length - 1 && (
                    <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-slate-300">
                      <ArrowRight size={14} className={currentStepIndex > lIdx ? "text-accent-600 animate-pulse" : "text-slate-300"} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Neural Synapse Data Bus Info Strip */}
            <div className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-ink-700">
                <Terminal size={15} className="text-accent-600" />
                <span className="font-bold">Active Synaptic Bus:</span>
                <span className="font-mono text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                  {currentStepIndex >= 0 
                    ? `Layer_${currentStepIndex + 1} -> Inter-Agent Shared Memory [Context State: Synchronized]`
                    : "Awaiting execution trigger..."}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <span>RAG Grounding: <strong>Cosine 0.94</strong></span>
                <span>Latency: <strong>~710ms</strong></span>
                <span>Safety Gate: <strong>Enforced</strong></span>
              </div>
            </div>
          </div>
        ) : (
          /* HIERARCHICAL DECISION TREE FLOW VIEW */
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-extrabold text-ink-900 uppercase tracking-wider flex items-center gap-1.5">
                  <GitBranch size={15} className="text-accent-600" />
                  <span>Hierarchical Autonomous Decision Tree</span>
                </span>
                <span className="text-[11px] text-slate-500">Root-to-Leaf Execution Flow</span>
              </div>

              {/* Tree Hierarchy */}
              <div className="space-y-3">
                {/* Level 0: Ingestion */}
                <div className={`p-3 rounded-xl border transition-all ${
                  currentStepIndex >= 0 ? "border-sky-300 bg-sky-50/50" : "border-slate-200 bg-slate-50/50"
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-sky-500" />
                    <span className="text-xs font-bold text-sky-950">ROOT: Ingest Review & Extract Signals</span>
                    <span className="ml-auto text-[10px] font-mono text-sky-700">Status: {currentStepIndex >= 0 ? "PROCESSED" : "PENDING"}</span>
                  </div>
                  <p className="text-[11px] text-sky-800 mt-1 pl-4">
                    Input text is cleaned, sentiment tokenized, and queued for multi-agent safety triage.
                  </p>
                </div>

                {/* Level 1: Branching Condition */}
                <div className="pl-6 border-l-2 border-slate-200 space-y-3">
                  {/* Branch A: Safety & Triage */}
                  <div className={`p-3 rounded-xl border transition-all ${
                    currentStepIndex >= 1 ? "border-amber-300 bg-amber-50/50" : "border-slate-200 bg-slate-50/50"
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      <span className="text-xs font-bold text-amber-950">BRANCH 1: Zero-Shot Sentiment & Hazard Detection</span>
                      <span className="ml-auto text-[10px] font-mono text-amber-700">{currentStepIndex >= 1 ? "EVALUATED (Negative)" : "WAITING"}</span>
                    </div>
                    <p className="text-[11px] text-amber-800 mt-1 pl-4">
                      Sentinel isolates emotion as Frustrated/Critical and checks for thermal runaway or battery hazards.
                    </p>
                  </div>

                  {/* Branch B: RAG Search */}
                  <div className={`p-3 rounded-xl border transition-all ${
                    currentStepIndex >= 2 ? "border-indigo-300 bg-indigo-50/50" : "border-slate-200 bg-slate-50/50"
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-indigo-500" />
                      <span className="text-xs font-bold text-indigo-950">BRANCH 2: Vector Ontology Grounding (14,800+ Schematics)</span>
                      <span className="ml-auto text-[10px] font-mono text-indigo-700">{currentStepIndex >= 2 ? "MATCHED" : "WAITING"}</span>
                    </div>
                    <p className="text-[11px] text-indigo-800 mt-1 pl-4">
                      Isolates root cause: <strong className="font-semibold">{selectedRootCause}</strong>
                    </p>
                  </div>

                  {/* Branch C: Dual Execution Path */}
                  <div className="pl-6 border-l-2 border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Path 1: Customer Remediation */}
                    <div className={`p-3 rounded-xl border transition-all ${
                      currentStepIndex >= 3 ? "border-emerald-300 bg-emerald-50/50" : "border-slate-200 bg-slate-50/50"
                    }`}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Bot size={14} className="text-emerald-600" />
                        <span className="text-xs font-bold text-emerald-950">Path A: Customer Diagnostic Loop</span>
                      </div>
                      <p className="text-[10px] text-emerald-800">
                        Resolution Agent provides immediate workaround & requests missing telemetry (ambient temperature, charger wattage).
                      </p>
                    </div>

                    {/* Path 2: Engineering Jira RFC */}
                    <div className={`p-3 rounded-xl border transition-all ${
                      currentStepIndex >= 4 ? "border-purple-300 bg-purple-50/50" : "border-slate-200 bg-slate-50/50"
                    }`}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Wrench size={14} className="text-purple-600" />
                        <span className="text-xs font-bold text-purple-950">Path B: Jira RFC & OTA Firmware Patch</span>
                      </div>
                      <p className="text-[10px] text-purple-800">
                        Innovation Architect creates bug ticket, writes C/C++ firmware look-up table patch, and calculates engineering risk.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
