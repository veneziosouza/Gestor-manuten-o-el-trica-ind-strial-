export type ElectricalNavTab =
  | "motors"
  | "safety_loto"
  | "diagnostic"
  | "diagrams"
  | "calculator"
  | "cables"
  | "maintenance"
  | "predictive"
  | "interlocks"
  | "reports";

export type NavTab = ElectricalNavTab;

// ----------------------------------------------------
// 1. MOTORES & EQUIPAMENTOS ELÉTRICOS
// ----------------------------------------------------
export type MotorStatus = "operational" | "maintenance" | "alert" | "stopped";
export type EquipmentCategory = "motor" | "transformer" | "generator" | "compressor" | "pump" | "fan" | "panel";
export type StarterType = "direct" | "star_delta" | "soft_starter" | "vfd" | "compensator";
export type CriticalityLevel = "high" | "medium" | "low";

export interface OperatingMeasurements {
  currentR?: number;
  currentS?: number;
  currentT?: number;
  voltageRS?: number;
  voltageST?: number;
  voltageTR?: number;
  temperatureCelsius?: number;
  vibrationRMS?: number; // mm/s
  insulationResistanceMOhm?: number; // MΩ
}

export interface Motor {
  id: string;
  tag: string;
  name: string;
  area: string;
  panelTag: string;
  category?: EquipmentCategory;
  powerCV: number;
  powerKW: number;
  nominalVoltage: number; // 220, 380, 440
  nominalCurrent: number; // In (A)
  powerFactor: number; // cos phi
  efficiency: number; // % (ex: 93.5)
  rpm: number;
  poles: number;
  frequency: number; // 60 Hz
  serviceFactor: number; // FS (ex: 1.15)
  ipCode: string; // IP55, IP66
  insulationClass: string; // F, H
  starterType: StarterType;
  criticality: CriticalityLevel;
  status: MotorStatus;
  healthIndex: number; // 0 - 100%
  startingCurrentRatio?: number; // Ip/In (ex: 7.2)
  driveBearing?: string; // e.g. 6208-2Z C3
  oppositeDriveBearing?: string; // e.g. 6207-2Z C3
  measurements?: OperatingMeasurements;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  notes?: string;
}

// ----------------------------------------------------
// 2. COMPONENTES DO CIRCUITO
// ----------------------------------------------------
export type ComponentType =
  | "circuit_breaker"
  | "contactor"
  | "thermal_relay"
  | "vfd"
  | "soft_starter"
  | "fuse"
  | "transformer"
  | "terminal"
  | "surge_protector"
  | "other";

export interface ElectricalComponent {
  id: string;
  motorId: string;
  tag: string;
  name: string;
  type: ComponentType;
  brand: string;
  model: string;
  ratedCurrent?: number; // Corrente nominal
  settingRange?: string; // Faixa de ajuste (ex: "23-32A")
  ratedVoltage?: number;
  status: "ok" | "warning" | "defective";
  installationDate?: string;
  notes?: string;
}

// ----------------------------------------------------
// 3. ANEXOS TÉCNICOS & MANUAIS PARA IA
// ----------------------------------------------------
export type AttachmentCategory =
  | "vfd_manual"
  | "nameplate_photo"
  | "datasheet"
  | "wiring_diagram"
  | "maintenance_report"
  | "field_photo"
  | "other";

export interface EquipmentAttachment {
  id: string;
  equipmentId: string;
  equipmentTag: string;
  componentId?: string;
  componentTag?: string;
  title: string;
  fileName: string;
  category: AttachmentCategory;
  mimeType: string;
  fileSizeBytes: number;
  uploadDate: string;
  uploadedBy?: string;
  description?: string;
  dataUrl?: string;
  extractedText?: string;
  aiSummary?: string;
  tags?: string[];
  isConsultedByAI?: boolean;
}

// ----------------------------------------------------
// 4. DIAGRAMAS ELÉTRICOS (UNIFILAR & COMANDO)
// ----------------------------------------------------
export type SymbolType =
  | "power_source"
  | "circuit_breaker"
  | "motor_breaker"
  | "contactor_no"
  | "contactor_nc"
  | "thermal_relay"
  | "motor_ac"
  | "soft_starter"
  | "vfd"
  | "pushbutton_no"
  | "pushbutton_nc"
  | "pilot_lamp"
  | "transformer"
  | "fuse"
  | "ground";

export interface DiagramElement {
  id: string;
  type: SymbolType;
  x: number;
  y: number;
  rotation?: number;
  label: string;
  tag: string;
  state?: "closed" | "open" | "energized" | "tripped";
  properties?: Record<string, any>;
}

export interface DiagramWire {
  id: string;
  fromId: string;
  fromPin: string;
  toId: string;
  toPin: string;
  isEnergized?: boolean;
  phase?: "R" | "S" | "T" | "N" | "PE" | "DC+" | "DC-";
}

export interface CircuitDiagram {
  id: string;
  title: string;
  motorId?: string;
  description: string;
  type: "single_line" | "three_line" | "control_logic";
  elements: DiagramElement[];
  wires: DiagramWire[];
  createdAt: string;
  updatedAt: string;
}

// ----------------------------------------------------
// 5. MANUTENÇÃO & ORDENS DE SERVIÇO
// ----------------------------------------------------
export type MaintenanceType = "preventive" | "corrective" | "predictive" | "improvement";
export type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "delayed";

export interface MaintenanceRecord {
  id: string;
  code?: string; // OS-2026-001
  motorId: string;
  motorTag: string;
  componentId?: string;
  componentTag?: string;
  type: MaintenanceType;
  status?: MaintenanceStatus;
  scheduledDate?: string;
  executionDate?: string;
  date?: string;
  technician: string;
  description: string;
  actionsTaken?: string;
  replacedParts?: string[];
  costBRL?: number;
  cost?: number;
  operatingHoursAtService?: number;
  measurementsBefore?: OperatingMeasurements;
  measurementsAfter?: OperatingMeasurements;
  findings?: string;
}

// ----------------------------------------------------
// 6. INSPEÇÃO PREDITIVA (VIBRAÇÃO, TERMOGRAFIA, ISOLAMENTO)
// ----------------------------------------------------
export interface PredictiveMeasurement {
  id: string;
  motorId: string;
  motorTag: string;
  date: string;
  technician?: string;
  vibrationRMSDriveBearing?: number; // mm/s
  vibrationRMSOppositeBearing?: number; // mm/s
  vibrationOverallRMS?: number;
  temperatureDriveEndCelsius?: number;
  insulationResistanceMOhm?: number;
  vibrationSeverityZone?: "A" | "B" | "C" | "D"; // ISO 10816-3 (A=Excelente, B=Bom, C=Alerta, D=Perigo)
  thermalCameraHotspotCelsius?: number;
  thermalDeltaTCelsius?: number;
  insulationResistanceMOhm500V?: number;
  polarizationIndexPI?: number;
  dielectricAbsorptionRatioDAR?: number;
  status?: "normal" | "warning" | "critical";
  recommendations?: string;
  notes?: string;
}

// ----------------------------------------------------
// 7. CABOS & ROTEAMENTO
// ----------------------------------------------------
export interface CableRun {
  id: string;
  tag: string; // CAB-101
  motorId: string;
  motorTag: string;
  panelTag: string;
  conductorMaterial: "copper" | "aluminum";
  insulationType: "EPR" | "XLPE" | "PVC";
  ratedVoltageKV: "0.6/1kV" | "750V";
  crossSectionMM2: number; // 4, 6, 10, 16, 25, 35, 50, etc.
  numberOfConductorsPerPhase: number;
  lengthMeters: number;
  installationMethod: "B1" | "B2" | "C" | "D" | "E" | "F"; // NBR 5410
  ambientTemperatureCelsius: number;
  voltageDropPercentage: number;
  trayFillRatioPercentage: number;
  status: "ok" | "overload" | "drop_excessive";
}

// ----------------------------------------------------
// 8. SEGURANÇA LOTO & NR-10
// ----------------------------------------------------
export interface LotoStep {
  stepNumber: number;
  instruction: string;
  verificationMethod: string;
  toolOrPpeRequired: string;
}

export interface LotoProcedure {
  id: string;
  motorId: string;
  motorTag: string;
  equipmentName: string;
  panelTag: string;
  pteNumber: string; // PTE-NR10-2026-042
  padlockNumber: string; // LOTO-TAG-3829
  voltageLevel: string; // 380V Trifásico
  responsibleTechnician: string;
  authorizingEngineer: string;
  requiredPPE: string[];
  steps: LotoStep[];
  notes?: string;
}

// ----------------------------------------------------
// 9. INTERTRAVAMENTOS & LÓGICAS ELÉTRICAS
// ----------------------------------------------------
export interface InterlockRule {
  id: string;
  motorId: string;
  motorTag: string;
  triggerCondition?: string;
  blockedEquipmentTags?: string[];
  interlockType?: "safety" | "process" | "mechanical";
  status?: "active" | "bypassed" | "tripped";
  lastTestedDate?: string;
  description: string;
  sourceMotorTag?: string;
  targetMotorTag?: string;
  condition?: string;
  action?: string;
  type?: string;
}

// ----------------------------------------------------
// 10. DIAGNÓSTICO IA
// ----------------------------------------------------
export interface ManualCitation {
  documentTitle: string;
  parameterOrSection?: string;
  relevance: string;
}

export interface DiagnosticResult {
  probableCause: string;
  technicalExplanation?: string;
  severityLevel: "BAIXA" | "MÉDIA" | "ALTA" | "CRÍTICA";
  immediateSafetyInstructions: string[];
  fieldActionPlan: string[];
  preventiveRecommendations: string[];
  safetyWarning: string;
  manualCitations?: ManualCitation[];
}
