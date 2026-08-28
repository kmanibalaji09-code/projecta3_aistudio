import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Bot, 
  Cpu, 
  Sparkles, 
  Layers, 
  Zap, 
  Activity, 
  ShieldCheck, 
  ChevronRight, 
  Play, 
  FileText, 
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Terminal,
  Database,
  Sliders
} from "lucide-react";
import { Layout } from "../components/Layout";
import { AgentWorkflowPanel } from "../components/AgentWorkflowPanel";
import { LiveReasoningTrace } from "../components/LiveReasoningTrace";
import { DynamicKnowledgeOntology } from "../components/DynamicKnowledgeOntology";
import { analyzeReviewApi, listWorkflowLogsApi } from "../services/apiClient";
import type { SentinelAnalysis } from "../types";

const KNOWLEDGE_DOMAINS = [
  {
    name: "Battery / Power Management",
    icon: Zap,
    color: "text-amber-600 bg-amber-50 border-amber-200",
    tags: ["PMIC Fuel-Gauge", "Li-ion Degradation", "LPM Wake-Locks", "USB-PD Negotiation"],
    description: "Trained on Coulomb-counter drift, 0-to-100% calibration cycles, high-rate thermal throttles, and sleep-state sensor rail power gating.",
    samplePrompt: "The battery percentage drops from 40% to 5% instantly after 20 minutes of outdoor usage."
  },
  {
    name: "Connectivity & Wireless (RF)",
    icon: Activity,
    color: "text-blue-600 bg-blue-50 border-blue-200",
    tags: ["BLE Handshake", "50-Ohm Trace Matching", "AFH Channel Blacklist", "Multi-point Audio"],
    description: "Trained on RF antenna attenuation, 2.4GHz Wi-Fi coexistence interference, packet drop supervisory timeouts, and AAC/LDAC codec renegotiation.",
    samplePrompt: "Bluetooth drops connection whenever I put the phone in my back pocket or near a microwave."
  },
  {
    name: "Acoustic & Audio Engine (DSP)",
    icon: Layers,
    color: "text-purple-600 bg-purple-50 border-purple-200",
    tags: ["FIR/IIR Filter Coefficients", "THD Sweep Analysis", "ANC Gasket Sealing", "Driver Voice Coil"],
    description: "Trained on voice-coil clipping, harmonic distortion at >6kHz, ANC microphone cavity resonance, and soft limiter gain-staging at -1.5dB true-peak.",
    samplePrompt: "There is a terrible crackling and buzzing sound in the left earcup when listening to high pitch vocals."
  },
  {
    name: "Thermal Regulation & Safety",
    icon: AlertTriangle,
    color: "text-rose-600 bg-rose-50 border-rose-200",
    tags: ["TIM Graphene 6.0 W/m-K", "Load Shedding @ 45°C", "Thermal Imaging QC", "Chassis Heat Venting"],
    description: "Trained on thermal interface material contact area, localized SoC hotspots, dynamic throttling daemon, and passive convection channel design.",
    samplePrompt: "The unit gets burning hot near the ear cushion and shut down by itself after 30 minutes."
  },
  {
    name: "Mechanical & Structural Durability",
    icon: Wrench,
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    tags: ["SUS304 CNC Pivot Pins", "Torque Stress Fatigue", "15k Cycle Endurance", "Tactile Switch Bounce"],
    description: "Trained on cyclic fatigue fractures under >15Nm torque, wall thickness reinforcement (1.8mm), and micro-switch oxidation debouncing.",
    samplePrompt: "The right folding hinge snapped with a loud crack when taking them off normally."
  },
  {
    name: "Biometrics & Sensor Array",
    icon: Cpu,
    color: "text-indigo-600 bg-indigo-50 border-indigo-200",
    tags: ["Optical PPG Reflectance", "Kalman IMU Filtering", "GNSS Ephemeris Cache", "Multi-Skin Metrology"],
    description: "Trained on green/IR photodiode saturation during aerobic acceleration, skin reflectance back-scatter reduction, and GPS satellite acquisition.",
    samplePrompt: "Heart rate monitor freezes at 85 bpm while running sprints and GPS takes 5 minutes to lock."
  }
];

export function AgentWorkflow() {
  const navigate = useNavigate();
  const [hasIssue, setHasIssue] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState(0);
  const [activeWorkflowTab, setActiveWorkflowTab] = useState<"trace_visualizer" | "knowledge_catalog" | "pipeline_status">("trace_visualizer");

  useEffect(() => {
    listWorkflowLogsApi()
      .then((logs) => setHasIssue(logs.some((log) => log.agent === "Product Innovation Architect")))
      .catch(() => undefined);
  }, []);

  return (
    <Layout 
      title="Agent Intelligence & Reasoning Trace" 
      subtitle="Live multi-agent decision telemetry, Chain-of-Thought execution & failure isolation"
    >
      <div className="space-y-6">
        {/* Navigation Tabs for Presentation */}
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-ink-200 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveWorkflowTab("trace_visualizer")}
              className={`focus-ring inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeWorkflowTab === "trace_visualizer"
                  ? "bg-accent-600 text-white shadow-sm"
                  : "bg-white text-ink-700 border border-ink-200 hover:bg-ink-50"
              }`}
            >
              <Terminal size={14} />
              <span>Live Reasoning Trace Visualizer</span>
              <span className="rounded-full bg-accent-100 text-accent-800 px-1.5 py-0.2 text-[10px] ml-1 font-extrabold">
                CoT
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveWorkflowTab("knowledge_catalog")}
              className={`focus-ring inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeWorkflowTab === "knowledge_catalog"
                  ? "bg-accent-600 text-white shadow-sm"
                  : "bg-white text-ink-700 border border-ink-200 hover:bg-ink-50"
              }`}
            >
              <Database size={14} />
              <span>Universal Ontology & Dynamic RAG</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveWorkflowTab("pipeline_status")}
              className={`focus-ring inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeWorkflowTab === "pipeline_status"
                  ? "bg-accent-600 text-white shadow-sm"
                  : "bg-white text-ink-700 border border-ink-200 hover:bg-ink-50"
              }`}
            >
              <Cpu size={14} />
              <span>Architecture & Multi-Agent Roles</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-ink-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Multi-Agent Runtime Engine: Online</span>
          </div>
        </div>

        {/* TAB 1: LIVE REASONING TRACE VISUALIZER */}
        {activeWorkflowTab === "trace_visualizer" && (
          <div className="space-y-6">
            <LiveReasoningTrace 
              onOpenJira={() => navigate("/issues")}
              onOpenCase={() => navigate("/cases")}
            />
          </div>
        )}

        {/* TAB 2: UNIVERSAL KNOWLEDGE ONTOLOGY & DYNAMIC MULTI-AGENT RAG */}
        {activeWorkflowTab === "knowledge_catalog" && (
          <DynamicKnowledgeOntology 
            onSelectScenarioPrompt={(prompt) => {
              setActiveWorkflowTab("trace_visualizer");
            }}
          />
        )}

        {/* TAB 3: PIPELINE & MULTI-AGENT ROLES */}
        {activeWorkflowTab === "pipeline_status" && (
          <div className="space-y-6">
            {/* Visual Pipeline Banner */}
            <div className="card p-6 md:p-8">
              <div className="mb-6 flex flex-col justify-between gap-2 border-b border-ink-100 pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-ink-900">Multi-Agent Triaging Pipeline</h2>
                  <p className="text-sm text-ink-500">Autonomous workflow from raw customer review to validated Jira engineering ticket.</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Autonomous Crew Active
                </span>
              </div>
              <AgentWorkflowPanel hasIssue={hasIssue} />
            </div>

            {/* Roles Breakdown */}
            <div className="card p-6">
              <h3 className="mb-3 text-sm font-bold text-ink-900">Agent Roles & Responsibilities in Project A3</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-ink-200 p-4">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-sm text-ink-900">
                    <CheckCircle2 size={16} className="text-accent-600" />
                    Product Sentinel
                  </div>
                  <p className="text-xs text-ink-500 leading-relaxed">
                    Ingests negative customer feedback, detects safety hazards, assesses emotion, and maps symptoms to hardware failure taxonomy.
                  </p>
                </div>
                <div className="rounded-xl border border-ink-200 p-4">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-sm text-ink-900">
                    <CheckCircle2 size={16} className="text-accent-600" />
                    Resolution Agent
                  </div>
                  <p className="text-xs text-ink-500 leading-relaxed">
                    Interacts with customers, gathers missing telemetry parameters, maintains structured case memory, and provides immediate troubleshooting.
                  </p>
                </div>
                <div className="rounded-xl border border-ink-200 p-4">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-sm text-ink-900">
                    <CheckCircle2 size={16} className="text-accent-600" />
                    Innovation Architect
                  </div>
                  <p className="text-xs text-ink-500 leading-relaxed">
                    Aggregates recurring failure patterns into structured engineering RFCs, Jira bug tickets, and firmware patch recommendations.
                  </p>
                </div>
                <div className="rounded-xl border border-ink-200 p-4">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-sm text-ink-900">
                    <CheckCircle2 size={16} className="text-accent-600" />
                    Human Engineer
                  </div>
                  <p className="text-xs text-ink-500 leading-relaxed">
                    Retains final approval over all generated engineering issues and can edit, approve, or reject tickets before production merge.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

