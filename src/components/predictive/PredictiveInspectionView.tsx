import React, { useState } from "react";
import { PredictiveMeasurement, Motor } from "../../types";
import { Activity, Thermometer, Gauge, Zap, AlertTriangle, CheckCircle2 } from "lucide-react";

interface PredictiveInspectionViewProps {
  measurements: PredictiveMeasurement[];
  motors: Motor[];
}

export const PredictiveInspectionView: React.FC<PredictiveInspectionViewProps> = ({
  measurements,
  motors,
}) => {
  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Activity className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Inspeção Preditiva & Análise de Tendência
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Monitoramento de vibração global (ISO 10816), termografia por infravermelho e medições periódicas de isolação (Megômetro NBR 5383).
            </p>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {measurements.map((m) => {
          const motor = motors.find((mot) => mot.id === m.motorId);

          return (
            <div key={m.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                    {m.motorTag}
                  </span>
                  <span className="font-bold text-white">{motor?.name || "Equipamento"}</span>
                </div>
                <span className="text-[11px] text-slate-400">{m.date}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Vibração RMS</span>
                  <strong className={`font-bold ${m.vibrationOverallRMS > 3.5 ? "text-amber-400" : "text-emerald-400"}`}>
                    {m.vibrationOverallRMS} mm/s
                  </strong>
                  <span className="text-[10px] text-slate-500 block">Zona ISO 10816</span>
                </div>

                <div>
                  <span className="text-slate-500 block">Temp. Carcaça</span>
                  <strong className={`font-bold ${m.temperatureDriveEndCelsius > 75 ? "text-rose-400" : "text-slate-200"}`}>
                    {m.temperatureDriveEndCelsius}°C
                  </strong>
                  <span className="text-[10px] text-slate-500 block">Mancal Dianteiro</span>
                </div>

                <div>
                  <span className="text-slate-500 block">Megômetro</span>
                  <strong className="text-emerald-400 font-bold">{m.insulationResistanceMOhm} MΩ</strong>
                  <span className="text-[10px] text-slate-500 block">Tensão: 1000V</span>
                </div>
              </div>

              {m.notes && (
                <p className="text-[11px] text-slate-300 bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
                  <strong className="text-slate-400">Diagnóstico do Inspetor:</strong> {m.notes}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
