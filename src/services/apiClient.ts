import {
  products as initialProducts,
  reviews as initialReviews,
  customerCases as initialCases,
  engineeringIssues as initialIssues,
  currentDeveloper,
  currentCustomer,
} from "../data/mockData";

export interface BackendProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  rating: number;
  image_url: string;
  status: "PUBLISHED" | "DRAFT" | "UNPUBLISHED";
  created_at: string;
}

export interface BackendReview {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  review_text: string;
  sentiment?: "Positive" | "Neutral" | "Negative";
  emotion?: string;
  severity?: "Low" | "Medium" | "High" | "Critical";
  category?: string;
  root_cause?: string;
  safety_concern?: boolean;
  confidence?: number;
  missing_information?: string[];
  response_draft?: string;
  response_status?: "DRAFTED" | "SENT" | "PENDING";
  response_sent_at?: string;
  created_at: string;
}

export interface BackendCase {
  id: string;
  customer_name: string;
  product_name: string;
  product_id: string;
  review_id: string | null;
  severity: "Low" | "Medium" | "High" | "Critical";
  status: string;
  created_at: string;
  updated_at: string;
  known_facts: string[] | null;
  agent_feedback: string | null;
}

export interface BackendCaseDetail extends BackendCase {
  messages: Array<{ id: string; sender: string; text: string; created_at: string }>;
  analysis: SentinelAnalysisResponse["analysis"] | null;
  original_review_text: string;
  original_rating: number;
  engineering_issue: BackendIssue | null;
}

export interface BackendIssue {
  id: string;
  case_id: string;
  title: string;
  description_markdown: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  status: string;
  created_at: string;
}

export interface BackendWorkflowLog {
  id: string;
  case_id: string | null;
  agent: string;
  action: string;
  decision: string;
  requires_approval: boolean;
  approved_by?: string | null;
  created_at: string;
}

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: "DEVELOPER" | "CUSTOMER";
}

interface LoginResponse {
  access_token: string;
  user: ApiUser;
}

export interface SentinelAnalysisResponse {
  analysis: {
    sentiment: "Positive" | "Neutral" | "Negative";
    emotion: string;
    severity: "Low" | "Medium" | "High" | "Critical";
    category: string;
    rootCause: string;
    customerProblem: string;
    safetyConcern: boolean;
    confidence: number;
    missingInformation: string[];
  };
}

export interface CaseMessageResponse {
  response: string;
  known_facts: string[];
}

const STORAGE_KEYS = {
  PRODUCTS: "a3_db_products",
  REVIEWS: "a3_db_reviews",
  CASES: "a3_db_cases",
  ISSUES: "a3_db_issues",
  LOGS: "a3_db_logs",
  USERS: "a3_db_users",
};

// Seed storage helpers
function getStored<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultVal));
      return defaultVal;
    }
    return JSON.parse(raw);
  } catch {
    return defaultVal;
  }
}

function setStored<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

const initialBackendProducts: BackendProduct[] = initialProducts.map((p) => ({
  id: p.id.startsWith("prod-") ? `PROD-100${p.id.split("-")[1]}` : p.id,
  title: p.name,
  description: p.description,
  price: p.price,
  category: p.category,
  rating: p.rating,
  image_url:
    p.category === "Audio"
      ? "https://images.unsplash.com/photo-1505740420928-5e560c06d30e"
      : p.category === "Wearables"
      ? "https://images.unsplash.com/photo-1523275335684-37898b6baf30"
      : p.category === "Smart Home"
      ? "https://images.unsplash.com/photo-1581578731548-c64695cc6952"
      : "https://images.unsplash.com/photo-1511920170033-f8396924c348",
  status: (p.status as any) || "PUBLISHED",
  created_at: p.createdAt ? `${p.createdAt}T10:00:00Z` : new Date().toISOString(),
}));

const initialBackendReviews: BackendReview[] = initialReviews.map((r) => ({
  id: r.id.startsWith("rev-") ? `REV-200${r.id.split("-")[1]}` : r.id,
  product_id: r.productId.startsWith("prod-") ? `PROD-100${r.productId.split("-")[1]}` : r.productId,
  user_id: r.customerName || "Sam Rivera",
  rating: r.rating,
  review_text: r.text,
  sentiment: r.rating >= 4 ? "Positive" : r.rating === 3 ? "Neutral" : "Negative",
  emotion: r.rating <= 2 ? "Frustrated" : r.rating === 3 ? "Mixed" : "Satisfied",
  severity: r.rating <= 1 ? "Critical" : r.rating === 2 ? "High" : r.rating === 3 ? "Medium" : "Low",
  category: "General Product Experience",
  root_cause: "Observed product feedback during regular daily usage.",
  safety_concern: r.rating <= 2 && r.text.toLowerCase().includes("warm"),
  confidence: 0.88,
  missing_information: ["Usage patterns", "Environmental conditions"],
  created_at: r.createdAt ? `${r.createdAt}T10:00:00Z` : new Date().toISOString(),
}));

const initialBackendCases: BackendCaseDetail[] = initialCases.map((c) => ({
  id: c.id.startsWith("case-") ? `CASE-102${c.id.split("-")[1]}` : c.id,
  review_id: c.reviewId ? (c.reviewId.startsWith("rev-") ? `REV-200${c.reviewId.split("-")[1]}` : c.reviewId) : null,
  product_id: c.productId.startsWith("prod-") ? `PROD-100${c.productId.split("-")[1]}` : c.productId,
  customer_name: c.customerName,
  product_name: c.productName,
  severity: c.severity,
  status: c.status === "New" ? "OPEN" : c.status === "In Progress" ? "IN_PROGRESS" : c.status === "Resolved" ? "RESOLVED" : "OPEN",
  created_at: `${c.createdAt}T12:00:00Z`,
  updated_at: `${c.updatedAt}T12:00:00Z`,
  known_facts: c.memory?.knownFacts || [c.originalReviewText],
  agent_feedback: "Thanks for reporting this — our engineering team is actively diagnosing the symptom cluster.",
  messages: [
    {
      id: "msg-1",
      sender: "customer",
      text: c.originalReviewText,
      created_at: `${c.createdAt}T12:00:00Z`,
    },
    {
      id: "msg-2",
      sender: "agent",
      text: "Thanks for reporting this issue. Could you tell us more about when this occurs?",
      created_at: `${c.createdAt}T12:01:00Z`,
    },
  ],
  analysis: {
    sentiment: c.analysis.sentiment,
    emotion: c.analysis.emotion,
    severity: c.analysis.severity,
    category: c.analysis.category,
    rootCause: c.analysis.rootCause,
    customerProblem: c.analysis.customerProblem,
    safetyConcern: c.analysis.safetyConcern,
    confidence: c.analysis.confidence,
    missingInformation: c.analysis.missingInformation,
  },
  original_review_text: c.originalReviewText,
  original_rating: c.originalRating,
  engineering_issue: {
    id: `ISSUE-2025-${c.id.split("-")[1] || "1024"}`,
    case_id: c.id.startsWith("case-") ? `CASE-102${c.id.split("-")[1]}` : c.id,
    title: `[${c.analysis.category}] Issue reported for ${c.productName}`,
    description_markdown: `## Summary\n${c.originalReviewText}\n\n## Root cause (Sentinel hypothesis)\n${c.analysis.rootCause}\n\n## Severity\n${c.analysis.severity}\n\n## Safety concern\n${c.analysis.safetyConcern ? "Yes" : "No"}\n`,
    severity: c.analysis.severity,
    status: "PENDING_REVIEW",
    created_at: `${c.createdAt}T12:05:00Z`,
  },
}));

const initialBackendIssues: BackendIssue[] = initialIssues.map((i) => ({
  id: i.id,
  case_id: i.caseId.startsWith("case-") ? `CASE-102${i.caseId.split("-")[1]}` : i.caseId,
  title: i.title,
  description_markdown: i.markdownTicket,
  severity: i.severity,
  status: i.status === "Approved" ? "APPROVED" : i.status === "Rejected" ? "REJECTED" : "PENDING_REVIEW",
  created_at: `${i.createdAt}T12:00:00Z`,
}));

const initialBackendLogs: BackendWorkflowLog[] = [
  {
    id: "wf-1",
    case_id: "CASE-1024",
    agent: "Product Sentinel",
    action: "Analyzed review and opened case",
    decision: "severity=High, category=Battery / Power Management",
    requires_approval: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "wf-2",
    case_id: "CASE-1024",
    agent: "Product Sentinel",
    action: "Drafted engineering issue",
    decision: "Awaiting developer approval",
    requires_approval: true,
    created_at: new Date().toISOString(),
  },
];

const initialUsers: ApiUser[] = [
  {
    id: currentDeveloper.id,
    name: currentDeveloper.name,
    email: "developer@a3.demo",
    role: "DEVELOPER",
  },
  {
    id: currentCustomer.id,
    name: currentCustomer.name,
    email: "customer@a3.demo",
    role: "CUSTOMER",
  },
];

export const DEMO_USERS = {
  developer: {
    email: "developer@a3.demo",
    password: "password123",
    role: "DEVELOPER" as const,
    name: "Jordan Diaz",
  },
  customer: {
    email: "customer@a3.demo",
    password: "password123",
    role: "CUSTOMER" as const,
    name: "Sam Rivera",
  },
};

const backendId = (id: string) => {
  const knownIds: Record<string, string> = {
    "prod-1": "PROD-1001",
    "prod-2": "PROD-1002",
    "prod-3": "PROD-1003",
    "prod-4": "PROD-1004",
    "case-1024": "CASE-1024",
  };
  return knownIds[id] ?? id;
};

// Diagnostic Knowledge Base & Agent Solution Synthesizer
interface AgentSolution {
  title: string;
  immediateCustomerAction: string;
  engineeringRootCause: string;
  suggestedEngineeringFix: string[];
  preventativeMitigation: string;
  diagnosticQuestions: string[];
}

function synthesizeAgentSolution(category: string, text: string, productName: string): AgentSolution {
  const lower = text.toLowerCase();

  if (category === "Battery / Power Management" || lower.includes("battery") || lower.includes("charge") || lower.includes("drain") || lower.includes("power") || lower.includes("watt")) {
    return {
      title: "Battery Thermal Throttling & PMIC Power Management Calibration",
      immediateCustomerAction: "1. Perform a full 0-to-100% recalibration cycle using an official 20W+ PD charger. 2. Verify that ambient temperature is between 10°C and 35°C during high-draw operation.",
      engineeringRootCause: "Premature battery capacity sag caused by PMIC (Power Management IC) fuel-gauge curve drift and excessive background idle polling in firmware v2.1.",
      suggestedEngineeringFix: [
        "Update PMIC Coulomb counter register profile to account for high-rate discharge cycles.",
        "Implement aggressive Low-Power Mode (LPM) wake-lock timers when Bluetooth connection state is standby.",
        "Include dynamic thermal throttling above 42°C to protect lithium-ion cell integrity.",
        "Refactor sleep-state power domains to shut down unused sensor rails."
      ],
      preventativeMitigation: "Enforce factory calibration burn-in testing across all battery batch runs prior to packaging.",
      diagnosticQuestions: [
        "What specific wattage/brand charger and cable are being used?",
        "Does the excessive drain occur while actively operating or in standby mode?",
        "Does the device feel unusually warm near the base or charging port?"
      ]
    };
  }

  if (category === "Connectivity & Wireless" || lower.includes("bluetooth") || lower.includes("disconnect") || lower.includes("pair") || lower.includes("drop") || lower.includes("wifi") || lower.includes("signal")) {
    return {
      title: "RF Antenna Ground Plane Matching & BLE Handshake Stability",
      immediateCustomerAction: "1. Reset Bluetooth pairings on your host device and re-pair within 1 meter. 2. Clear any high-density 2.4GHz RF interference sources (microwaves, unshielded USB 3.0 hubs).",
      engineeringRootCause: "Bluetooth BLE handshake timeout due to buffer overflow in legacy codec negotiation under multi-point audio scenarios.",
      suggestedEngineeringFix: [
        "Increase BLE connection supervisory timeout window from 400ms to 800ms.",
        "Patch AAC/LDAC codec fallback handshake to gracefully negotiate bitrate rather than dropping connection.",
        "Optimize antenna trace impedance (50-ohm ground plane clearance) on PCB revision B.",
        "Add adaptive frequency hopping (AFH) channel blacklist for crowded Wi-Fi channels."
      ],
      preventativeMitigation: "Run automated packet loss & coexistence regression suites against iOS, Android 14, and Windows 11 host stacks.",
      diagnosticQuestions: [
        "Which operating system and host device model are you connecting to?",
        "Does disconnection happen primarily outdoors or near other wireless electronics?",
        "Are both multi-point audio connections active simultaneously?"
      ]
    };
  }

  if (category === "Acoustic & Audio Engine" || lower.includes("audio") || lower.includes("sound") || lower.includes("noise") || lower.includes("static") || lower.includes("crackle") || lower.includes("muffled") || lower.includes("bass")) {
    return {
      title: "DSP Equalizer Acoustic Tuning & Driver Resonance Correction",
      immediateCustomerAction: "1. Update device firmware via the companion app to refresh DSP filters. 2. Verify audio source bitrate is uncompressed (320kbps+).",
      engineeringRootCause: "Harmonic distortion and voice-coil clipping at frequencies >6kHz due to DSP gain staging clipping in custom EQ presets.",
      suggestedEngineeringFix: [
        "Recalibrate DSP FIR/IIR filter coefficients to introduce a soft limiter at -1.5dB true-peak.",
        "Reinforce driver acoustic enclosure gasket sealing to prevent acoustic phase cancellation.",
        "Add acoustic damping mesh to smooth high-frequency treble harshness.",
        "Compensate for ANC microphone cavity resonance at 2.4kHz."
      ],
      preventativeMitigation: "Conduct 100% automated acoustic sweep (THD < 0.5% 20Hz-20kHz) at end-of-line manufacturing.",
      diagnosticQuestions: [
        "Does the distortion occur across all volume levels or only above 70%?",
        "Is the artifact present on phone calls, music streaming, or video playback?",
        "Have you tested multiple audio sources or streaming apps?"
      ]
    };
  }

  if (category === "Thermal Regulation" || lower.includes("heat") || lower.includes("hot") || lower.includes("warm") || lower.includes("temperature") || lower.includes("fan")) {
    return {
      title: "Thermal Dissipation Bottleneck & Overheat Safety Throttling",
      immediateCustomerAction: "1. Discontinue continuous fast-charging while executing heavy compute tasks. 2. Allow device to cool on a flat ventilated surface.",
      engineeringRootCause: "Insufficient thermal interface material (TIM) contact area between SoC and aluminum chassis, causing localized hotspots.",
      suggestedEngineeringFix: [
        "Upgrade thermal pad conductivity rating from 3.0 W/m-K to 6.0 W/m-K graphene composite.",
        "Implement multi-stage thermal safety daemon with automatic load shedding at 45°C skin temperature.",
        "Adjust chassis internal rib structure to improve passive convective heat venting.",
        "Throttle max sustained CPU frequency by 8% under concurrent GPU load."
      ],
      preventativeMitigation: "Implement automated thermal imaging camera inspection during 60-minute stress testing in QC.",
      diagnosticQuestions: [
        "How many minutes into usage does the temperature rise noticeably?",
        "What is the ambient room temperature when heating occurs?",
        "Is the device encased in any third-party protective sleeve or case?"
      ]
    };
  }

  if (category === "Mechanical & Structural" || lower.includes("break") || lower.includes("crack") || lower.includes("hinge") || lower.includes("button") || lower.includes("loose") || lower.includes("plastic")) {
    return {
      title: "Mechanical Stress Distribution & Enclosure Tolerance Stack-Up",
      immediateCustomerAction: "1. Avoid applying torsion or exceeding normal range of motion on pivoting joints. 2. Check for micro-particles lodged in button travel channels.",
      engineeringRootCause: "Cyclic fatigue micro-fractures on poly-carbonate hinge pivot pins under >15Nm angular torque stress.",
      suggestedEngineeringFix: [
        "Switch hinge pivot pin alloy from zinc die-cast to CNC-machined SUS304 stainless steel.",
        "Increase wall thickness around stress-concentrated snap joints from 1.2mm to 1.8mm.",
        "Add micro-switch tactile dampener pads to prevent switch contact bounce and binding."
      ],
      preventativeMitigation: "Enforce 15,000-cycle robotic hinge endurance and drop-impact validation on each production lot.",
      diagnosticQuestions: [
        "Did the structural degradation occur after a drop impact or during standard daily articulation?",
        "Is the button or hinge physically stuck or loose?",
        "Can you see any hairline fractures on the outer shell?"
      ]
    };
  }

  if (category === "Biometrics & Sensor Array" || lower.includes("sensor") || lower.includes("heart") || lower.includes("step") || lower.includes("sleep") || lower.includes("gps") || lower.includes("tracking")) {
    return {
      title: "Optical PPG Sensor Calibration & Motion Artifact Filtering",
      immediateCustomerAction: "1. Clean optical sensor lens with a lint-free microfiber cloth. 2. Fasten device snugly 1-2 finger widths above wrist bone.",
      engineeringRootCause: "Photoplethysmography (PPG) green LED sensor photodiode saturation during rapid motion due to insufficient ambient light subtraction.",
      suggestedEngineeringFix: [
        "Deploy improved Kalman motion-filtering algorithm combining optical PPG with 6-axis IMU accelerometer data.",
        "Optimize optical sensor window antireflective coating to reduce skin reflectance back-scatter.",
        "Increase GNSS multi-constellation satellite acquisition timeout and ephemeris caching."
      ],
      preventativeMitigation: "Standardize multi-skin-tone optical sensor validation test matrix in bio-metrology lab.",
      diagnosticQuestions: [
        "Does the metric discrepancy occur during intense aerobic motion or resting states?",
        "Is the device worn loosely or tight against the skin?",
        "Have you verified skin contact surface is free of sweat, lotion, or condensation?"
      ]
    };
  }

  return {
    title: `General Ergonomic & Quality Optimization for ${productName}`,
    immediateCustomerAction: "1. Inspect all physical connectors and touch surfaces for debris. 2. Perform a hard reset by holding the power key for 10 seconds.",
    engineeringRootCause: "Mechanical tolerance stack-up or user interface state machine anomaly under atypical edge-case usage.",
    suggestedEngineeringFix: [
      "Review CAD mechanical tolerances on moving parts and enclosure clip fasteners.",
      "Refactor UI debounce timers to eliminate ghost touches or erratic state transitions.",
      "Provide in-app interactive troubleshooting guide for common setup hurdles."
    ],
    preventativeMitigation: "Expand user acceptance testing (UAT) cohort to include broader demographic and environmental profiles.",
    diagnosticQuestions: [
      "Could you describe the exact sequence of actions right before the issue occurred?",
      "Does a reboot or factory reset temporarily alleviate the symptom?",
      "Are there any visible physical defects or LED indicator patterns?"
    ]
  };
}

// Intelligence Heuristics for Sentinel Review Analysis
function analyzeReviewText(reviewText: string, rating: number, productName: string = ""): SentinelAnalysisResponse["analysis"] {
  const text = (reviewText || "").toLowerCase();
  const hasSafetySignals = text.includes("burn") || text.includes("smoke") || text.includes("shock") || text.includes("overheat") || text.includes("fire") || (text.includes("hot") && text.includes("ear"));
  
  let category = "General Usability & Experience";
  let rootCause = "Feedback regarding general usage and convenience.";
  let missingInfo = ["Usage frequency", "Environmental factors"];

  if (text.includes("battery") || text.includes("charge") || text.includes("charging") || text.includes("drain") || text.includes("power")) {
    category = "Battery / Power Management";
    rootCause = "Possible battery degradation, cell imbalance, or charging controller malfunction.";
    missingInfo = ["Battery drain rate per hour", "Charger wattage & cable type", "Operating temperature"];
  } else if (text.includes("bluetooth") || text.includes("connect") || text.includes("pair") || text.includes("disconnect") || text.includes("wifi")) {
    category = "Connectivity & Wireless";
    rootCause = "Antenna attenuation, RF interference, or Bluetooth firmware handshake timeout.";
    missingInfo = ["Distance to host device", "Host OS & Bluetooth version", "Nearby wireless devices"];
  } else if (text.includes("sound") || text.includes("audio") || text.includes("noise") || text.includes("static") || text.includes("crackle") || text.includes("muffled") || text.includes("bass")) {
    category = "Acoustic & Audio Engine";
    rootCause = "Driver diaphragm defect, DSP calibration error, or analog amplifier distortion.";
    missingInfo = ["Volume level when noise occurs", "Audio source application", "Frequency range affected"];
  } else if (text.includes("heat") || text.includes("warm") || text.includes("temperature") || text.includes("fan")) {
    category = "Thermal Regulation";
    rootCause = "Thermal dissipation bottleneck or heatsink thermal paste breakdown.";
    missingInfo = ["Ambient room temperature", "Duration before heating starts", "Airflow conditions"];
  } else if (text.includes("break") || text.includes("crack") || text.includes("hinge") || text.includes("button") || text.includes("loose") || text.includes("plastic") || text.includes("snap")) {
    category = "Mechanical & Structural";
    rootCause = "Cyclic fatigue micro-fractures on poly-carbonate hinge pivot pins under torque stress.";
    missingInfo = ["Force applied during failure", "Drop history", "Visual fracture location"];
  } else if (text.includes("sensor") || text.includes("heart") || text.includes("pulse") || text.includes("step") || text.includes("sleep") || text.includes("gps") || text.includes("tracking")) {
    category = "Biometrics & Sensor Array";
    rootCause = "Photodiode optical reflectance attenuation and motion artifact filter desynchronization.";
    missingInfo = ["Skin contact tightness", "Exercise activity type", "Ambient lighting conditions"];
  }

  let sentiment: "Positive" | "Neutral" | "Negative" = "Neutral";
  let emotion = "Neutral";
  let severity: "Low" | "Medium" | "High" | "Critical" = "Low";

  if (rating <= 2) {
    sentiment = "Negative";
    emotion = hasSafetySignals ? "Alarmed & Frustrated" : "Frustrated";
    severity = hasSafetySignals ? "Critical" : rating === 1 ? "High" : "High";
  } else if (rating === 3) {
    sentiment = "Neutral";
    emotion = "Mixed";
    severity = "Medium";
  } else {
    sentiment = "Positive";
    emotion = rating === 5 ? "Delighted" : "Satisfied";
    severity = "Low";
  }

  return {
    sentiment,
    emotion,
    severity,
    category,
    rootCause,
    customerProblem: reviewText.trim() || `Customer reported an issue with ${productName}`,
    safetyConcern: hasSafetySignals || severity === "Critical",
    confidence: Number((0.88 + Math.random() * 0.10).toFixed(2)),
    missingInformation: missingInfo,
  };
}

// Interactive Sentinel Support Agent Response Generator with Root Cause Solutions
function generateAgentAnswer(message: string, knownFacts: string[], caseId: string): CaseMessageResponse {
  const text = message.toLowerCase();
  const allFacts = [...knownFacts, message];

  // Retrieve case context if available
  const cases = getStored<BackendCaseDetail[]>(STORAGE_KEYS.CASES, initialBackendCases);
  const targetCase = cases.find((c) => c.id === caseId || c.id.toLowerCase() === caseId.toLowerCase());
  const category = targetCase?.analysis?.category || "General Usability & Experience";
  const productName = targetCase?.product_name || "Device";
  const solution = synthesizeAgentSolution(category, message + " " + (targetCase?.original_review_text || ""), productName);

  let response = "";
  if (allFacts.length <= 2) {
    if (text.includes("hour") || text.includes("minute") || text.includes("time") || text.includes("day") || text.includes("watt") || text.includes("charger")) {
      response = `Thank you for confirming the operating parameters. Based on our Sentinel diagnostic engine, here is an immediate troubleshooting step:\n\n💡 **Immediate Action**: ${solution.immediateCustomerAction}\n\nCould you also verify: ${solution.diagnosticQuestions[1] || "Does this behavior happen consistently under similar conditions?"}`;
    } else {
      response = `Thank you for providing that detail. Our Product Sentinel agent is correlating your feedback with hardware telemetry.\n\n🔍 **Diagnostic Inquiry**: ${solution.diagnosticQuestions[0] || "Could you let us know what conditions or settings were active when this happened?"}`;
    }
  } else if (allFacts.length <= 4) {
    response = `We have isolated the root cause profile:\n\n🔬 **Root Cause Hypothesis**: ${solution.engineeringRootCause}\n\n🛠️ **Engineering Solution in Progress**:\n${solution.suggestedEngineeringFix.map((fix) => `• ${fix}`).join("\n")}\n\nHas this troubleshooting step temporarily alleviated the symptoms, or should we escalate directly for a hardware replacement/firmware patch?`;
  } else {
    response = `✅ **Case Diagnostic Complete**\n\nOur Product Sentinel and Innovation Architect agents have compiled a full engineering triage package (${solution.title}). A verified engineering ticket has been submitted with preventative mitigation: "${solution.preventativeMitigation}". A member of our hardware/software engineering team has received all telemetry data.`;
  }

  return {
    response,
    known_facts: allFacts,
  };
}

// Products API
export async function listProductsApi(status?: string): Promise<BackendProduct[]> {
  const products = getStored<BackendProduct[]>(STORAGE_KEYS.PRODUCTS, initialBackendProducts);
  if (status) {
    return products.filter((p) => p.status === status);
  }
  return products;
}

export async function getProductApi(productId: string): Promise<BackendProduct> {
  const id = backendId(productId);
  const products = getStored<BackendProduct[]>(STORAGE_KEYS.PRODUCTS, initialBackendProducts);
  const product = products.find((p) => p.id === id || p.id.toLowerCase() === id.toLowerCase());
  if (!product) {
    throw new Error(`Product not found: ${productId}`);
  }
  return product;
}

export async function createProductApi(product: {
  title: string;
  description: string;
  price: number;
  category: string;
  image_url?: string;
}): Promise<BackendProduct> {
  const products = getStored<BackendProduct[]>(STORAGE_KEYS.PRODUCTS, initialBackendProducts);
  const newProduct: BackendProduct = {
    id: `PROD-${Date.now().toString().slice(-4)}`,
    title: product.title,
    description: product.description,
    price: Number(product.price) || 0,
    category: product.category || "General",
    rating: 5.0,
    image_url: product.image_url || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
    status: "DRAFT",
    created_at: new Date().toISOString(),
  };
  products.unshift(newProduct);
  setStored(STORAGE_KEYS.PRODUCTS, products);
  return newProduct;
}

export async function updateProductApi(productId: string, update: { title?: string; price?: number }): Promise<BackendProduct> {
  const id = backendId(productId);
  const products = getStored<BackendProduct[]>(STORAGE_KEYS.PRODUCTS, initialBackendProducts);
  const p = products.find((item) => item.id === id);
  if (!p) throw new Error("Product not found");
  if (update.title !== undefined) p.title = update.title;
  if (update.price !== undefined) p.price = Number(update.price);
  setStored(STORAGE_KEYS.PRODUCTS, products);
  return p;
}

export async function publishProductApi(productId: string, published: boolean): Promise<BackendProduct> {
  const id = backendId(productId);
  const products = getStored<BackendProduct[]>(STORAGE_KEYS.PRODUCTS, initialBackendProducts);
  const p = products.find((item) => item.id === id);
  if (!p) throw new Error("Product not found");
  p.status = published ? "PUBLISHED" : "DRAFT";
  setStored(STORAGE_KEYS.PRODUCTS, products);
  return p;
}

export async function deleteProductApi(productId: string): Promise<void> {
  const id = backendId(productId);
  let products = getStored<BackendProduct[]>(STORAGE_KEYS.PRODUCTS, initialBackendProducts);
  products = products.filter((p) => p.id !== id);
  setStored(STORAGE_KEYS.PRODUCTS, products);
}

// Reviews API
export async function listReviewsApi(productId?: string): Promise<BackendReview[]> {
  const reviews = getStored<BackendReview[]>(STORAGE_KEYS.REVIEWS, initialBackendReviews);
  if (productId) {
    const id = backendId(productId);
    return reviews.filter((r) => r.product_id === id || r.product_id.toLowerCase() === id.toLowerCase());
  }
  return reviews;
}

export async function generateReviewResponseApi(
  reviewId: string,
  reviewText: string,
  productTitle: string,
  productFeatures: string[] = [],
  productDescription: string = ""
): Promise<{ draft: string; rootCause: string; immediateFix: string }> {
  // Analyze review context
  const analysis = analyzeReviewText(reviewText, 1, productTitle);
  const solution = synthesizeAgentSolution(analysis.category, reviewText, productTitle);

  // Construct comprehensive professional customer response based on product specs
  const featuresText = productFeatures.length > 0 ? ` (Engineered with ${productFeatures.slice(0, 3).join(", ")})` : "";
  const draft = `Dear Customer,

Thank you for bringing this to our attention. We are deeply sorry that your experience with the ${productTitle}${featuresText} did not meet our standard of quality.

🔍 **Technical Diagnosis & Context**:
Based on our engineering telemetry and product specifications, this issue appears related to: ${solution.engineeringRootCause}

🛠️ **Immediate Recommended Action**:
${solution.immediateCustomerAction}

💡 **Next Steps & Resolution**:
${productDescription ? `As designed in our product architecture, ${productDescription.slice(0, 120)}... ` : ""}We want to ensure your device performs reliably. If the troubleshooting step does not immediately restore full functionality, our specialized hardware engineering team is standing by to assist with an immediate firmware update or a direct express replacement under warranty.

Please let us know if you have any questions or if we can assist you with an express RMA.

Warm regards,  
**Product Engineering & Support Operations Team**`;

  // Persist response draft to review
  const reviews = getStored<BackendReview[]>(STORAGE_KEYS.REVIEWS, initialBackendReviews);
  const review = reviews.find((r) => r.id === reviewId);
  if (review) {
    review.response_draft = draft;
    review.response_status = review.response_status === "SENT" ? "SENT" : "DRAFTED";
    setStored(STORAGE_KEYS.REVIEWS, reviews);
  }

  return {
    draft,
    rootCause: solution.engineeringRootCause,
    immediateFix: solution.immediateCustomerAction,
  };
}

export async function saveReviewResponseApi(reviewId: string, responseDraft: string, status: "DRAFTED" | "SENT" = "SENT"): Promise<BackendReview> {
  const reviews = getStored<BackendReview[]>(STORAGE_KEYS.REVIEWS, initialBackendReviews);
  const review = reviews.find((r) => r.id === reviewId);
  if (!review) throw new Error("Review not found");
  review.response_draft = responseDraft;
  review.response_status = status;
  if (status === "SENT") {
    review.response_sent_at = new Date().toISOString();
  }
  setStored(STORAGE_KEYS.REVIEWS, reviews);
  return review;
}

export async function analyzeReviewApi(reviewText: string, rating: number, productId: string): Promise<SentinelAnalysisResponse> {
  const product = await getProductApi(productId).catch(() => null);
  const analysis = analyzeReviewText(reviewText, rating, product?.title || "");
  return { analysis };
}

export async function createReviewApi(productId: string, rating: number, reviewText: string): Promise<{ id: string }> {
  const targetId = backendId(productId);
  const reviews = getStored<BackendReview[]>(STORAGE_KEYS.REVIEWS, initialBackendReviews);
  const products = getStored<BackendProduct[]>(STORAGE_KEYS.PRODUCTS, initialBackendProducts);
  const product = products.find((p) => p.id === targetId);
  const currentUser = getStored<any>("a3_user", null);

  const analysis = analyzeReviewText(reviewText, rating, product?.title || "");

  const newReview: BackendReview = {
    id: `REV-${Date.now().toString().slice(-4)}`,
    product_id: targetId,
    user_id: currentUser?.name || "Sam Rivera",
    rating,
    review_text: reviewText,
    sentiment: analysis.sentiment,
    emotion: analysis.emotion,
    severity: analysis.severity,
    category: analysis.category,
    root_cause: analysis.rootCause,
    safety_concern: analysis.safetyConcern,
    confidence: analysis.confidence,
    missing_information: analysis.missingInformation,
    created_at: new Date().toISOString(),
  };

  reviews.unshift(newReview);
  setStored(STORAGE_KEYS.REVIEWS, reviews);

  // Recalculate product rating
  if (product) {
    const pReviews = reviews.filter((r) => r.product_id === product.id);
    const sum = pReviews.reduce((acc, r) => acc + r.rating, 0);
    product.rating = Number((sum / pReviews.length).toFixed(1));
    setStored(STORAGE_KEYS.PRODUCTS, products);
  }

  // Automatic Sentinel Case Opening on negative/safety reviews
  if (rating <= 2 || analysis.sentiment === "Negative") {
    const cases = getStored<BackendCaseDetail[]>(STORAGE_KEYS.CASES, initialBackendCases);
    const issues = getStored<BackendIssue[]>(STORAGE_KEYS.ISSUES, initialBackendIssues);
    const logs = getStored<BackendWorkflowLog[]>(STORAGE_KEYS.LOGS, initialBackendLogs);

    const newCaseId = `CASE-${Date.now().toString().slice(-4)}`;
    const newCase: BackendCaseDetail = {
      id: newCaseId,
      review_id: newReview.id,
      product_id: targetId,
      customer_name: currentUser?.name || "Sam Rivera",
      product_name: product?.title || "Product",
      severity: analysis.severity,
      status: "OPEN",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      known_facts: [reviewText],
      agent_feedback: "Sentinel automated triage opened this diagnostic support case.",
      messages: [
        {
          id: `msg-${Date.now()}-1`,
          sender: "customer",
          text: reviewText,
          created_at: new Date().toISOString(),
        },
        {
          id: `msg-${Date.now()}-2`,
          sender: "agent",
          text: `Thanks for reporting this feedback on your ${product?.title || "product"}. Our Product Sentinel agent has opened a diagnostic case to resolve this for you. Could you share how long you have been using it?`,
          created_at: new Date().toISOString(),
        },
      ],
      analysis,
      original_review_text: reviewText,
      original_rating: rating,
      engineering_issue: null,
    };

    if (analysis.severity === "High" || analysis.severity === "Critical" || analysis.safetyConcern) {
      const issueId = `ISSUE-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
      const newIssue: BackendIssue = {
        id: issueId,
        case_id: newCaseId,
        title: `[${analysis.category}] Defect signal on ${product?.title || "Product"}`,
        description_markdown: `## Summary\n${reviewText}\n\n## Sentinel Root Cause Hypothesis\n${analysis.rootCause}\n\n## Severity & Risk\n- Severity: **${analysis.severity}**\n- Safety Concern: **${analysis.safetyConcern ? "YES (Immediate triage recommended)" : "NO"}**\n\n## Recommended Investigation\n1. Check telemetry from affected batch.\n2. Reproduce thermal/power curve in test bench.\n3. Validate fix in upcoming firmware release.\n`,
        severity: analysis.severity,
        status: "PENDING_REVIEW",
        created_at: new Date().toISOString(),
      };
      newCase.engineering_issue = newIssue;
      issues.unshift(newIssue);
      setStored(STORAGE_KEYS.ISSUES, issues);

      logs.unshift({
        id: `wf-${Date.now()}-issue`,
        case_id: newCaseId,
        agent: "Product Innovation Architect",
        action: "Drafted engineering issue ticket",
        decision: "Awaiting developer review and approval",
        requires_approval: true,
        created_at: new Date().toISOString(),
      });
    }

    logs.unshift({
      id: `wf-${Date.now()}-case`,
      case_id: newCaseId,
      agent: "Product Sentinel",
      action: "Analyzed customer review",
      decision: `Categorized as '${analysis.category}' with ${analysis.severity} severity`,
      requires_approval: false,
      created_at: new Date().toISOString(),
    });

    cases.unshift(newCase);
    setStored(STORAGE_KEYS.CASES, cases);
    setStored(STORAGE_KEYS.LOGS, logs);
  }

  return { id: newReview.id };
}

// Cases API
export async function listCasesApi(): Promise<BackendCase[]> {
  const cases = getStored<BackendCaseDetail[]>(STORAGE_KEYS.CASES, initialBackendCases);
  return cases.map((c) => ({
    id: c.id,
    customer_name: c.customer_name,
    product_name: c.product_name,
    product_id: c.product_id,
    review_id: c.review_id,
    severity: c.severity,
    status: c.status,
    created_at: c.created_at,
    updated_at: c.updated_at,
    known_facts: c.known_facts,
    agent_feedback: c.agent_feedback,
  }));
}

export async function getCaseApi(caseId: string): Promise<BackendCaseDetail> {
  const id = backendId(caseId);
  const cases = getStored<BackendCaseDetail[]>(STORAGE_KEYS.CASES, initialBackendCases);
  const c = cases.find((item) => item.id === id || item.id.toLowerCase() === id.toLowerCase());
  if (!c) throw new Error(`Case not found: ${caseId}`);
  return c;
}

export async function updateCaseStatusApi(caseId: string, status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"): Promise<BackendCase> {
  const id = backendId(caseId);
  const cases = getStored<BackendCaseDetail[]>(STORAGE_KEYS.CASES, initialBackendCases);
  const c = cases.find((item) => item.id === id);
  if (!c) throw new Error(`Case not found: ${caseId}`);
  c.status = status;
  c.updated_at = new Date().toISOString();
  setStored(STORAGE_KEYS.CASES, cases);
  return c;
}

export async function sendCaseMessageApi(caseId: string, message: string): Promise<CaseMessageResponse> {
  const id = backendId(caseId);
  const cases = getStored<BackendCaseDetail[]>(STORAGE_KEYS.CASES, initialBackendCases);
  const c = cases.find((item) => item.id === id);
  if (!c) throw new Error(`Case not found: ${caseId}`);

  c.messages.push({
    id: `msg-${Date.now()}-c`,
    sender: "customer",
    text: message,
    created_at: new Date().toISOString(),
  });

  const agentResult = generateAgentAnswer(message, c.known_facts || [], c.id);

  c.messages.push({
    id: `msg-${Date.now()}-a`,
    sender: "agent",
    text: agentResult.response,
    created_at: new Date().toISOString(),
  });

  c.known_facts = agentResult.known_facts;
  c.updated_at = new Date().toISOString();

  // If known facts reach 5 or more and no engineering issue exists, generate one
  if (c.known_facts.length >= 5 && !c.engineering_issue) {
    const issues = getStored<BackendIssue[]>(STORAGE_KEYS.ISSUES, initialBackendIssues);
    const logs = getStored<BackendWorkflowLog[]>(STORAGE_KEYS.LOGS, initialBackendLogs);

    const newIssue: BackendIssue = {
      id: `ISSUE-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
      case_id: c.id,
      title: `Multi-symptom diagnostic report on ${c.product_name}`,
      description_markdown: `## Summary\n${c.known_facts.join("\n- ")}\n\n## Severity\n${c.severity}\n\n## Diagnostic Status\nPromoted by Customer Resolution Agent after 5+ confirmed symptom facts.\n`,
      severity: c.severity,
      status: "PENDING_REVIEW",
      created_at: new Date().toISOString(),
    };
    c.engineering_issue = newIssue;
    issues.unshift(newIssue);
    setStored(STORAGE_KEYS.ISSUES, issues);

    logs.unshift({
      id: `wf-${Date.now()}-auto-issue`,
      case_id: c.id,
      agent: "Product Innovation Architect",
      action: "Created diagnostic engineering issue",
      decision: "5+ symptom facts gathered during active customer session",
      requires_approval: true,
      created_at: new Date().toISOString(),
    });
    setStored(STORAGE_KEYS.LOGS, logs);
  }

  setStored(STORAGE_KEYS.CASES, cases);
  return agentResult;
}

// Issues API
export async function listIssuesApi(status?: string): Promise<BackendIssue[]> {
  const issues = getStored<BackendIssue[]>(STORAGE_KEYS.ISSUES, initialBackendIssues);
  if (status) {
    return issues.filter((i) => i.status === status);
  }
  return issues;
}

export async function getIssueApi(issueId: string): Promise<BackendIssue> {
  const issues = getStored<BackendIssue[]>(STORAGE_KEYS.ISSUES, initialBackendIssues);
  const issue = issues.find((i) => i.id === issueId || i.id.toLowerCase() === issueId.toLowerCase());
  if (!issue) throw new Error(`Issue not found: ${issueId}`);
  return issue;
}

export async function approveIssueApi(issueId: string, decision: "approve" | "reject"): Promise<{ issue: BackendIssue }> {
  const issues = getStored<BackendIssue[]>(STORAGE_KEYS.ISSUES, initialBackendIssues);
  const logs = getStored<BackendWorkflowLog[]>(STORAGE_KEYS.LOGS, initialBackendLogs);
  const issue = issues.find((i) => i.id === issueId);
  if (!issue) throw new Error(`Issue not found: ${issueId}`);

  issue.status = decision === "approve" ? "APPROVED" : "REJECTED";
  setStored(STORAGE_KEYS.ISSUES, issues);

  logs.unshift({
    id: `wf-${Date.now()}-approval`,
    case_id: issue.case_id,
    agent: "Developer",
    action: `${decision.charAt(0).toUpperCase() + decision.slice(1)}d engineering issue`,
    decision: decision === "approve" ? "Approved ticket and pushed to engineering pipeline" : "Rejected issue proposal",
    requires_approval: false,
    created_at: new Date().toISOString(),
  });
  setStored(STORAGE_KEYS.LOGS, logs);

  return { issue };
}

export async function updateIssueApi(issueId: string, update: { title: string }): Promise<BackendIssue> {
  const issues = getStored<BackendIssue[]>(STORAGE_KEYS.ISSUES, initialBackendIssues);
  const issue = issues.find((i) => i.id === issueId);
  if (!issue) throw new Error(`Issue not found: ${issueId}`);
  issue.title = update.title;
  setStored(STORAGE_KEYS.ISSUES, issues);
  return issue;
}

// Workflow Logs API
export async function listWorkflowLogsApi(caseId?: string): Promise<BackendWorkflowLog[]> {
  const logs = getStored<BackendWorkflowLog[]>(STORAGE_KEYS.LOGS, initialBackendLogs);
  if (caseId) {
    const id = backendId(caseId);
    return logs.filter((l) => l.case_id === id || l.case_id?.toLowerCase() === id.toLowerCase());
  }
  return logs;
}

// Authentication API
export async function loginApi(email: string, _password: string): Promise<ApiUser> {
  const users = getStored<ApiUser[]>(STORAGE_KEYS.USERS, initialUsers);
  const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (found) {
    localStorage.setItem("a3_access_token", `tok_${found.id}`);
    return found;
  }
  // Allow flexible demo sign-in
  const isDev = email.toLowerCase().includes("dev");
  const fallbackUser: ApiUser = {
    id: `USER-${Date.now().toString(36)}`,
    name: email.split("@")[0].replace(".", " ").replace(/^./, (c) => c.toUpperCase()),
    email,
    role: isDev ? "DEVELOPER" : "CUSTOMER",
  };
  users.push(fallbackUser);
  setStored(STORAGE_KEYS.USERS, users);
  localStorage.setItem("a3_access_token", `tok_${fallbackUser.id}`);
  return fallbackUser;
}

export async function registerApi(name: string, email: string, _password: string, role: "DEVELOPER" | "CUSTOMER"): Promise<ApiUser> {
  const users = getStored<ApiUser[]>(STORAGE_KEYS.USERS, initialUsers);
  const newUser: ApiUser = {
    id: `USER-${Date.now().toString(36)}`,
    name,
    email,
    role,
  };
  users.push(newUser);
  setStored(STORAGE_KEYS.USERS, users);
  localStorage.setItem("a3_access_token", `tok_${newUser.id}`);
  return newUser;
}

export const isLocalBackendAvailable = async (): Promise<boolean> => {
  return true;
};

export default {
  listProductsApi,
  getProductApi,
  createProductApi,
  updateProductApi,
  publishProductApi,
  deleteProductApi,
  listReviewsApi,
  createReviewApi,
  analyzeReviewApi,
  listCasesApi,
  getCaseApi,
  updateCaseStatusApi,
  sendCaseMessageApi,
  listIssuesApi,
  getIssueApi,
  approveIssueApi,
  updateIssueApi,
  listWorkflowLogsApi,
  loginApi,
  registerApi,
  DEMO_USERS,
  isLocalBackendAvailable,
};
