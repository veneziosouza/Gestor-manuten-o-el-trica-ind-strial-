import React, { useState } from "react";
import { CircuitDiagram, DiagramElement, DiagramWire, Motor } from "../../types";
import { ElectricalSymbolRenderer } from "./ElectricalSymbols";
import {
  Zap,
  Play,
  RotateCcw,
  Printer,
  Download,
  Plus,
  Sliders,
  CheckCircle2,
  AlertCircle,
  FileCode,
} from "lucide-react";

interface CircuitDiagramEditorProps {
  diagrams: CircuitDiagram[];
  motors: Motor[];
  onSaveDiagram: (diagram: CircuitDiagram) => void;
  selectedMotorId?: string;
}

export const CircuitDiagramEditor: React.FC<CircuitDiagramEditorProps> = ({
  diagrams,
  motors,
  onSaveDiagram,
  selectedMotorId,
}) => {
  const initialDiag = selectedMotorId
    ? diagrams.find((d) => d.motorId === selectedMotorId) || diagrams[0]
    : diagrams[0];

  const [activeDiagramId, setActiveDiagramId] = useState<string>(initialDiag?.id || diagrams[0]?.id || "");
  const [isSimulating, setIsSimulating] = useState(true);

  const activeDiagram = diagrams.find((d) => d.id === activeDiagramId) || diagrams[0];

  // Toggle element state
  const handleToggleElement = (elementId: string) => {
    if (!activeDiagram) return;
    const updatedElements = activeDiagram.elements.map((el) => {
      if (el.id === elementId) {
        const nextState = el.state === "open" ? ("closed" as const) : ("open" as const);
        return { ...el, state: nextState };
      }
      return el;
    });

    const updated: CircuitDiagram = {
      ...activeDiagram,
      elements: updatedElements,
      updatedAt: new Date().toISOString().split("T")[0],
    };
    onSaveDiagram(updated);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-950/40 via-slate-900 to-slate-900 border border-blue-900/30 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Zap className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Diagramas Elétricos & Esquemas de Força
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold">
                NBR 5444 / IEC 60617
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Visualização interativa de circuitos trifilares, comando de partida, simulação de manobra e intertravamentos.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Diagrama</span>
          </button>
        </div>
      </div>

      {/* Diagram Selector & Canvas */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Esquema Atual:</span>
            <select
              value={activeDiagramId}
              onChange={(e) => setActiveDiagramId(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-bold"
            >
              {diagrams.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Clique nos disjuntores e contatores para alternar o estado aberto/fechado:</span>
          </div>
        </div>

        {/* Interactive Schematic Stage */}
        <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 min-h-[460px] flex items-center justify-center relative overflow-hidden">
          {/* Subtle Grid Background */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, #3b82f6 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          {activeDiagram && (
            <div className="flex flex-col items-center space-y-6 relative z-10 w-full max-w-lg">
              {activeDiagram.elements.map((el, idx) => (
                <React.Fragment key={el.id}>
                  <div
                    onClick={() => handleToggleElement(el.id)}
                    className="flex items-center gap-4 p-3 bg-slate-900/90 hover:bg-slate-850 border border-slate-700/80 rounded-xl shadow-lg cursor-pointer transition-all hover:scale-105 group w-full justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <ElectricalSymbolRenderer type={el.type} state={el.state} width={40} height={40} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-400">{el.tag}</span>
                          <span className="text-xs font-bold text-white">{el.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">Tipo: {el.type}</p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        el.state === "open"
                          ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                          : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      }`}
                    >
                      {el.state === "open" ? "ABERTO / DESLIGADO" : "FECHADO / CONDUZINDO"}
                    </span>
                  </div>

                  {idx < activeDiagram.elements.length - 1 && (
                    <div className="w-1 h-6 bg-blue-500/60 rounded-full my-[-8px] shadow-sm shadow-blue-500/50" />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
          <span>Legenda: Linhas azuis indicam condutores trifásicos sob tensão 380V.</span>
          <span>Última revisão do desenho técnico: {activeDiagram?.updatedAt}</span>
        </div>
      </div>
    </div>
  );
};
