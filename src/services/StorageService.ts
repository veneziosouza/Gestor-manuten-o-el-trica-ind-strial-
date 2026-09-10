import {
  Motor,
  ElectricalComponent,
  CircuitDiagram,
  MaintenanceRecord,
  PredictiveMeasurement,
  CableRun,
  LotoProcedure,
  InterlockRule,
} from "../types";
import {
  INITIAL_MOTORS,
  INITIAL_COMPONENTS,
  INITIAL_DIAGRAMS,
  INITIAL_MAINTENANCE_RECORDS,
  INITIAL_PREDICTIVE_MEASUREMENTS,
  INITIAL_CABLES,
  INITIAL_LOTO_PROCEDURES,
  INITIAL_INTERLOCKS,
} from "../data/mockData";

const STORAGE_KEYS = {
  MOTORS: "eletrogestao_motors_v1",
  COMPONENTS: "eletrogestao_components_v1",
  DIAGRAMS: "eletrogestao_diagrams_v1",
  MAINTENANCE: "eletrogestao_maintenance_v1",
  PREDICTIVE: "eletrogestao_predictive_v1",
  CABLES: "eletrogestao_cables_v1",
  LOTO: "eletrogestao_loto_v1",
  INTERLOCKS: "eletrogestao_interlocks_v1",
};

export const StorageService = {
  getMotors(): Motor[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MOTORS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error("Erro ao carregar motores do storage:", e);
    }
    this.saveMotors(INITIAL_MOTORS);
    return INITIAL_MOTORS;
  },

  saveMotors(motors: Motor[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.MOTORS, JSON.stringify(motors));
    } catch (e) {
      console.error("Erro ao salvar motores:", e);
    }
  },

  getComponents(): ElectricalComponent[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMPONENTS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error("Erro ao carregar componentes:", e);
    }
    this.saveComponents(INITIAL_COMPONENTS);
    return INITIAL_COMPONENTS;
  },

  saveComponents(components: ElectricalComponent[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.COMPONENTS, JSON.stringify(components));
    } catch (e) {
      console.error("Erro ao salvar componentes:", e);
    }
  },

  getDiagrams(): CircuitDiagram[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DIAGRAMS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error("Erro ao carregar diagramas:", e);
    }
    this.saveDiagrams(INITIAL_DIAGRAMS);
    return INITIAL_DIAGRAMS;
  },

  saveDiagrams(diagrams: CircuitDiagram[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.DIAGRAMS, JSON.stringify(diagrams));
    } catch (e) {
      console.error("Erro ao salvar diagramas:", e);
    }
  },

  getMaintenance(): MaintenanceRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MAINTENANCE);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error("Erro ao carregar manutenção:", e);
    }
    this.saveMaintenance(INITIAL_MAINTENANCE_RECORDS);
    return INITIAL_MAINTENANCE_RECORDS;
  },

  saveMaintenance(records: MaintenanceRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(records));
    } catch (e) {
      console.error("Erro ao salvar manutenção:", e);
    }
  },

  getPredictive(): PredictiveMeasurement[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PREDICTIVE);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error("Erro ao carregar preditiva:", e);
    }
    this.savePredictive(INITIAL_PREDICTIVE_MEASUREMENTS);
    return INITIAL_PREDICTIVE_MEASUREMENTS;
  },

  savePredictive(measurements: PredictiveMeasurement[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PREDICTIVE, JSON.stringify(measurements));
    } catch (e) {
      console.error("Erro ao salvar preditiva:", e);
    }
  },

  getCables(): CableRun[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CABLES);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error("Erro ao carregar cabos:", e);
    }
    this.saveCables(INITIAL_CABLES);
    return INITIAL_CABLES;
  },

  saveCables(cables: CableRun[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CABLES, JSON.stringify(cables));
    } catch (e) {
      console.error("Erro ao salvar cabos:", e);
    }
  },

  getLotoProcedures(): LotoProcedure[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LOTO);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error("Erro ao carregar procedimentos LOTO:", e);
    }
    this.saveLotoProcedures(INITIAL_LOTO_PROCEDURES);
    return INITIAL_LOTO_PROCEDURES;
  },

  getLoto(): LotoProcedure[] {
    return this.getLotoProcedures();
  },

  saveLotoProcedures(procedures: LotoProcedure[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LOTO, JSON.stringify(procedures));
    } catch (e) {
      console.error("Erro ao salvar procedimentos LOTO:", e);
    }
  },

  saveLoto(procedures: LotoProcedure[]): void {
    this.saveLotoProcedures(procedures);
  },

  getInterlocks(): InterlockRule[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.INTERLOCKS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error("Erro ao carregar intertravamentos:", e);
    }
    this.saveInterlocks(INITIAL_INTERLOCKS);
    return INITIAL_INTERLOCKS;
  },

  saveInterlocks(interlocks: InterlockRule[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.INTERLOCKS, JSON.stringify(interlocks));
    } catch (e) {
      console.error("Erro ao salvar intertravamentos:", e);
    }
  },

  // Alias methods for clean hook usage in App.tsx
  loadMotors(): Motor[] {
    return this.getMotors();
  },

  loadComponents(): ElectricalComponent[] {
    return this.getComponents();
  },

  loadMaintenanceRecords(): MaintenanceRecord[] {
    return this.getMaintenance();
  },

  saveMaintenanceRecords(records: MaintenanceRecord[]): void {
    this.saveMaintenance(records);
  },

  loadLotoProcedures(): LotoProcedure[] {
    return this.getLotoProcedures();
  },

  loadDiagrams(): CircuitDiagram[] {
    return this.getDiagrams();
  },

  loadPredictiveMeasurements(): PredictiveMeasurement[] {
    return this.getPredictive();
  },

  loadInterlocks(): InterlockRule[] {
    return this.getInterlocks();
  },

  loadCableRuns(): CableRun[] {
    return this.getCables();
  },

  clearAll(): void {
    this.resetToDefault();
  },

  resetToDefault(): void {
    this.saveMotors(INITIAL_MOTORS);
    this.saveComponents(INITIAL_COMPONENTS);
    this.saveDiagrams(INITIAL_DIAGRAMS);
    this.saveMaintenance(INITIAL_MAINTENANCE_RECORDS);
    this.savePredictive(INITIAL_PREDICTIVE_MEASUREMENTS);
    this.saveCables(INITIAL_CABLES);
    this.saveLotoProcedures(INITIAL_LOTO_PROCEDURES);
    this.saveInterlocks(INITIAL_INTERLOCKS);
  },
};
