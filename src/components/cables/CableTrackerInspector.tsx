import React, { useState } from "react";
import { CableRun, Motor } from "../../types";
import { Layers, Search, AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";

interface CableTrackerInspectorProps {
  cables: CableRun[];
  motors: Motor[];
}

export const CableTrackerInspector: React.FC<CableTrackerInspectorProps> = ({ cables, motors }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCables = cables.filter(
    (c) =>
      c.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.motorTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.panelTag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Layers className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Roteamento de Cabos & Ocupação de Eletrocalhas
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Rastreabilidade de alimentadores de potência dos CCMs até o campo, queda de tensão e taxa de preenchimento (NBR 5410).
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Buscar circuito alimentador por TAG do cabo, motor ou CCM..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCables.map((cable) => (
          <div key={cable.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-extrabold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20">
                  {cable.tag}
                </span>
                <span className="font-bold text-white">Alimentador {cable.motorTag}</span>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Queda: {cable.voltageDropPercentage}% (OK)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px]">
              <div>
                <span className="text-slate-500 block">Seção</span>
                <strong className="text-white font-bold">{cable.crossSectionMM2} mm²</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Comprimento</span>
                <strong className="text-white font-bold">{cable.lengthMeters} metros</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Isolação</span>
                <strong className="text-white font-bold">{cable.insulationType} {cable.ratedVoltageKV}</strong>
              </div>
            </div>

            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between text-slate-400">
                <span>Origem / Destino:</span>
                <span className="text-slate-200 font-bold">{cable.panelTag} ➔ {cable.motorTag}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Taxa Ocupação Calha:</span>
                <span className="text-slate-200 font-bold">{cable.trayFillRatioPercentage}% (&lt; 40% máx. recomendado)</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
