import React, { useState } from "react";
import { InterlockRule, Motor } from "../../types";
import { Sliders, Search, ShieldCheck, AlertOctagon, Plus, CheckCircle2 } from "lucide-react";

interface InterlocksManagerViewProps {
  interlocks: InterlockRule[];
  motors: Motor[];
}

export const InterlocksManagerView: React.FC<InterlocksManagerViewProps> = ({
  interlocks,
  motors,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Sliders className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Matriz de Intertravamentos Elétricos & Lógicos
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Controle de regras de segurança entre equipamentos: bloqueio por emergência, dependência sequencial de partida e proteção mecânica.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {interlocks.map((rule) => (
          <div key={rule.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-extrabold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20">
                {rule.sourceMotorTag} ➔ {rule.targetMotorTag}
              </span>
              <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Tipo: {rule.type}
              </span>
            </div>

            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1.5 text-[11px]">
              <div>
                <span className="text-slate-500 block">Condição de Disparo:</span>
                <strong className="text-rose-400">{rule.condition}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Ação Executada:</span>
                <strong className="text-emerald-400">{rule.action}</strong>
              </div>
            </div>

            <p className="text-slate-300 text-[11px]">{rule.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
