import React, { useState } from "react";
import { LotoProcedure, Motor } from "../../types";
import { PteModal } from "./PteModal";
import {
  ShieldCheck,
  AlertOctagon,
  Lock,
  FileCheck,
  Printer,
  Search,
  Plus,
  Edit2,
  CheckCircle2,
  HardHat,
  Zap,
} from "lucide-react";

interface LotoSafetyViewProps {
  procedures: LotoProcedure[];
  motors: Motor[];
  onSaveProcedure: (procedure: LotoProcedure) => void;
  selectedMotorId?: string;
}

export const LotoSafetyView: React.FC<LotoSafetyViewProps> = ({
  procedures,
  motors,
  onSaveProcedure,
  selectedMotorId,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activePteProcedure, setActivePteProcedure] = useState<LotoProcedure | null>(null);

  const filteredProcedures = procedures.filter((p) => {
    const matchesSearch =
      p.motorTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.equipmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.panelTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.pteNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.padlockNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMotor = !selectedMotorId || p.motorId === selectedMotorId;
    return matchesSearch && matchesMotor;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border border-rose-900/30 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Segurança Operacional LOTO & NR-10
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
                Item 10.5.1
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Gerenciamento de bloqueio físico com cadeados, sinalização indelével, testes de ausência de tensão e emissão oficial de Permissão de Trabalho Especial (PTE).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 font-semibold">
            {procedures.length} Procedimento(s) Ativo(s)
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Buscar procedimento por TAG (ex: MTR-101), Painel CCM, número de PTE ou cadeado LOTO..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-rose-500 focus:outline-none"
        />
      </div>

      {/* Procedures List */}
      <div className="space-y-4">
        {filteredProcedures.map((proc) => {
          const motor = motors.find((m) => m.id === proc.motorId);

          return (
            <div
              key={proc.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all shadow-md space-y-4"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-extrabold text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20">
                    {proc.motorTag}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{proc.equipmentName}</h3>
                    <p className="text-[11px] text-slate-400">
                      Painel: <strong className="text-slate-300">{proc.panelTag}</strong> • Nível de Tensão: <strong className="text-blue-400">{proc.voltageLevel}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
                    🔒 {proc.padlockNumber}
                  </span>
                  <button
                    onClick={() => setActivePteProcedure(proc)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-950/40 transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Emitir Permissão de Trabalho (PTE)</span>
                  </button>
                </div>
              </div>

              {/* Steps Accordion / Details */}
              <div className="space-y-2">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Etapas de Desenergização & Bloqueio Obrigatórias
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {proc.steps.map((s) => (
                    <div
                      key={s.stepNumber}
                      className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-[10px]">
                          {s.stepNumber}
                        </span>
                        <strong className="text-white text-xs">{s.instruction}</strong>
                      </div>
                      <p className="text-[11px] text-slate-400 pl-7">
                        <span className="text-slate-500">Verificação:</span> {s.verificationMethod}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                <div>
                  Responsável: <strong className="text-slate-300">{proc.responsibleTechnician}</strong> • Autorizador: <strong className="text-slate-300">{proc.authorizingEngineer}</strong>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Em conformidade com NR-10 e NR-12</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* PTE Modal */}
      <PteModal
        isOpen={!!activePteProcedure}
        onClose={() => setActivePteProcedure(null)}
        procedure={activePteProcedure}
        motor={motors.find((m) => m.id === activePteProcedure?.motorId)}
        onSavePte={(updated) => {
          onSaveProcedure(updated);
          setActivePteProcedure(null);
        }}
      />
    </div>
  );
};
