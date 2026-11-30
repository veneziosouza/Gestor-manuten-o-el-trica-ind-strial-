import React, { useState, useEffect } from "react";
import {
  Motor,
  ElectricalComponent,
  MaintenanceRecord,
  LotoProcedure,
  CircuitDiagram,
  PredictiveMeasurement,
  InterlockRule,
  CableRun,
  ElectricalNavTab,
} from "./types";
import { StorageService } from "./services/StorageService";
import { ElectricalHeader } from "./components/common/ElectricalHeader";
import { MotorsDatabaseView } from "./components/motors/MotorsDatabaseView";
import { LotoSafetyView } from "./components/safety/LotoSafetyView";
import { DiagnosticAIAssistant } from "./components/diagnostic/DiagnosticAIAssistant";
import { CircuitDiagramEditor } from "./components/diagram/CircuitDiagramEditor";
import { CircuitSizingCalculator } from "./components/calculator/CircuitSizingCalculator";
import { CableTrackerInspector } from "./components/cables/CableTrackerInspector";
import { MaintenanceHistoryView } from "./components/maintenance/MaintenanceHistoryView";
import { PredictiveInspectionView } from "./components/predictive/PredictiveInspectionView";
import { InterlocksManagerView } from "./components/interlocks/InterlocksManagerView";
import { ReportsView } from "./components/reports/ReportsView";
import { OfflineIndicator } from "./components/pwa/OfflineIndicator";

export function App() {
  // Application Data States initialized from StorageService
  const [motors, setMotors] = useState<Motor[]>(() => StorageService.loadMotors());
  const [components, setComponents] = useState<ElectricalComponent[]>(() => StorageService.loadComponents());
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>(() =>
    StorageService.loadMaintenanceRecords()
  );
  const [procedures, setProcedures] = useState<LotoProcedure[]>(() => StorageService.loadLotoProcedures());
  const [diagrams, setDiagrams] = useState<CircuitDiagram[]>(() => StorageService.loadDiagrams());
  const [predictiveMeasurements, setPredictiveMeasurements] = useState<PredictiveMeasurement[]>(() =>
    StorageService.loadPredictiveMeasurements()
  );
  const [interlocks, setInterlocks] = useState<InterlockRule[]>(() => StorageService.loadInterlocks());
  const [cableRuns, setCableRuns] = useState<CableRun[]>(() => StorageService.loadCableRuns());

  // Navigation State
  const [activeTab, setActiveTab] = useState<ElectricalNavTab>("motors");
  const [focusedMotorId, setFocusedMotorId] = useState<string | undefined>(undefined);

  // Sync to StorageService
  useEffect(() => {
    StorageService.saveMotors(motors);
  }, [motors]);

  useEffect(() => {
    StorageService.saveComponents(components);
  }, [components]);

  useEffect(() => {
    StorageService.saveMaintenanceRecords(maintenanceRecords);
  }, [maintenanceRecords]);

  useEffect(() => {
    StorageService.saveLotoProcedures(procedures);
  }, [procedures]);

  useEffect(() => {
    StorageService.saveDiagrams(diagrams);
  }, [diagrams]);

  // Handlers for Motors
  const handleSaveMotor = (savedMotor: Motor) => {
    setMotors((prev) => {
      const exists = prev.some((m) => m.id === savedMotor.id);
      return exists ? prev.map((m) => (m.id === savedMotor.id ? savedMotor : m)) : [savedMotor, ...prev];
    });
  };

  const handleDeleteMotor = (motorId: string) => {
    setMotors((prev) => prev.filter((m) => m.id !== motorId));
    setComponents((prev) => prev.filter((c) => c.motorId !== motorId));
    setMaintenanceRecords((prev) => prev.filter((r) => r.motorId !== motorId));
  };

  // Handlers for Components
  const handleSaveComponent = (savedComponent: ElectricalComponent) => {
    setComponents((prev) => {
      const exists = prev.some((c) => c.id === savedComponent.id);
      return exists
        ? prev.map((c) => (c.id === savedComponent.id ? savedComponent : c))
        : [savedComponent, ...prev];
    });
  };

  const handleDeleteComponent = (componentId: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== componentId));
  };

  // Handlers for Maintenance Records
  const handleSaveMaintenanceRecord = (record: MaintenanceRecord) => {
    setMaintenanceRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [record, ...prev];
    });
  };

  const handleDeleteMaintenanceRecord = (id: string) => {
    setMaintenanceRecords((prev) => prev.filter((r) => r.id !== id));
  };

  // Handlers for LOTO Procedures
  const handleSaveProcedure = (savedProcedure: LotoProcedure) => {
    setProcedures((prev) => {
      const exists = prev.some((p) => p.id === savedProcedure.id);
      return exists
        ? prev.map((p) => (p.id === savedProcedure.id ? savedProcedure : p))
        : [savedProcedure, ...prev];
    });
  };

  // Handlers for Circuit Diagrams
  const handleSaveDiagram = (savedDiagram: CircuitDiagram) => {
    setDiagrams((prev) => {
      const exists = prev.some((d) => d.id === savedDiagram.id);
      return exists
        ? prev.map((d) => (d.id === savedDiagram.id ? savedDiagram : d))
        : [savedDiagram, ...prev];
    });
  };

  // Reset Data to Factory Defaults
  const handleResetData = () => {
    StorageService.clearAll();
    setMotors(StorageService.loadMotors());
    setComponents(StorageService.loadComponents());
    setMaintenanceRecords(StorageService.loadMaintenanceRecords());
    setProcedures(StorageService.loadLotoProcedures());
    setDiagrams(StorageService.loadDiagrams());
    setPredictiveMeasurements(StorageService.loadPredictiveMeasurements());
    setInterlocks(StorageService.loadInterlocks());
    setCableRuns(StorageService.loadCableRuns());
  };

  // Cross-Navigation helpers
  const handleNavigateToDiagram = (motorId?: string) => {
    setFocusedMotorId(motorId);
    setActiveTab("diagrams");
  };

  const handleNavigateToLoto = (motorId?: string) => {
    setFocusedMotorId(motorId);
    setActiveTab("safety_loto");
  };

  const handleNavigateToDiagnostic = (motorId?: string) => {
    setFocusedMotorId(motorId);
    setActiveTab("diagnostic");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white print:bg-white print:text-black print:min-h-0">
      {/* Main Top Header */}
      <ElectricalHeader
        activeTab={activeTab}
        onTabChange={(tab) => {
          setFocusedMotorId(undefined);
          setActiveTab(tab);
        }}
        onResetData={handleResetData}
      />

      {/* Primary Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 print:p-0 print:m-0 print:max-w-none print:w-full">
        {activeTab === "motors" && (
          <MotorsDatabaseView
            motors={motors}
            components={components}
            maintenanceRecords={maintenanceRecords}
            onSaveMotor={handleSaveMotor}
            onDeleteMotor={handleDeleteMotor}
            onSaveComponent={handleSaveComponent}
            onDeleteComponent={handleDeleteComponent}
            onNavigateToDiagram={handleNavigateToDiagram}
            onNavigateToLoto={handleNavigateToLoto}
            onNavigateToDiagnostic={handleNavigateToDiagnostic}
          />
        )}

        {activeTab === "safety_loto" && (
          <LotoSafetyView
            procedures={procedures}
            motors={motors}
            onSaveProcedure={handleSaveProcedure}
            selectedMotorId={focusedMotorId}
          />
        )}

        {activeTab === "diagnostic" && (
          <DiagnosticAIAssistant
            motors={motors}
            components={components}
            initialMotorId={focusedMotorId}
            onNavigateToLoto={handleNavigateToLoto}
          />
        )}

        {activeTab === "diagrams" && (
          <CircuitDiagramEditor
            diagrams={diagrams}
            motors={motors}
            onSaveDiagram={handleSaveDiagram}
            selectedMotorId={focusedMotorId}
          />
        )}

        {activeTab === "calculator" && <CircuitSizingCalculator />}

        {activeTab === "cables" && <CableTrackerInspector cables={cableRuns} motors={motors} />}

        {activeTab === "maintenance" && (
          <MaintenanceHistoryView
            records={maintenanceRecords}
            motors={motors}
            onSaveRecord={handleSaveMaintenanceRecord}
            onDeleteRecord={handleDeleteMaintenanceRecord}
          />
        )}

        {activeTab === "predictive" && (
          <PredictiveInspectionView measurements={predictiveMeasurements} motors={motors} />
        )}

        {activeTab === "interlocks" && <InterlocksManagerView interlocks={interlocks} motors={motors} />}

        {activeTab === "reports" && (
          <ReportsView
            motors={motors}
            maintenanceRecords={maintenanceRecords}
            procedures={procedures}
            measurements={predictiveMeasurements}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>EletroGestão • Sistema Especialista de Engenharia & Manutenção Elétrica Industrial</span>
          <span>Em conformidade com as normas NBR 5410, NBR 17094, NBR 5383, NR-10 e NR-12</span>
        </div>
      </footer>

      {/* PWA Offline Network Indicator */}
      <OfflineIndicator />
    </div>
  );
}

export default App;
