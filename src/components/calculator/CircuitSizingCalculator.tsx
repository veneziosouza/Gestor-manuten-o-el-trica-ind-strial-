import React, { useState } from "react";
import {
  Calculator,
  Zap,
  CheckCircle2,
  Shield,
  Layers,
  ArrowRight,
  Info,
} from "lucide-react";

export const CircuitSizingCalculator: React.FC = () => {
  const [powerCV, setPowerCV] = useState<number>(30);
  const [voltage, setVoltage] = useState<number>(380);
  const [powerFactor, setPowerFactor] = useState<number>(0.86);
  const [efficiency, setEfficiency] = useState<number>(93.5);
  const [startingRatio, setStartingRatio] = useState<number>(7.2);
  const [cableLength, setCableLength] = useState<number>(50);
  const [ambientTemp, setAmbientTemp] = useState<number>(35);
  const [conductorMaterial, setConductorMaterial] = useState<"copper" | "aluminum">("copper");
  const [starterType, setStarterType] = useState<"direct" | "star_delta" | "soft_starter" | "vfd">("star_delta");

  // Calculations
  const powerKW = powerCV * 0.7355;
  // In = (P * 1000) / (sqrt(3) * V * cosphi * eta/100)
  const nominalCurrent =
    (powerKW * 1000) / (Math.sqrt(3) * voltage * powerFactor * (efficiency / 100));

  const startingCurrent = nominalCurrent * startingRatio;

  // Thermal correction factor Ft (for 35C in EPR = 0.96)
  const ft = ambientTemp <= 30 ? 1.0 : ambientTemp <= 35 ? 0.96 : ambientTemp <= 40 ? 0.91 : 0.82;
  const correctedCurrent = nominalCurrent / ft;

  // Cable sizing standard table (approx. for EPR 3 phases in tray - Method C copper)
  // 2.5: 24A, 4: 32A, 6: 41A, 10: 57A, 16: 76A, 25: 101A, 35: 125A, 50: 151A, 70: 192A, 95: 232A
  let cableSection = 2.5;
  if (correctedCurrent > 24) cableSection = 4;
  if (correctedCurrent > 32) cableSection = 6;
  if (correctedCurrent > 41) cableSection = 10;
  if (correctedCurrent > 57) cableSection = 16;
  if (correctedCurrent > 76) cableSection = 25;
  if (correctedCurrent > 101) cableSection = 35;
  if (correctedCurrent > 125) cableSection = 50;
  if (correctedCurrent > 151) cableSection = 70;
  if (correctedCurrent > 192) cableSection = 95;

  // Resistivity: Copper ~ 0.0178 ohm.mm2/m
  const rho = conductorMaterial === "copper" ? 0.0178 : 0.028;
  // Voltage drop 3-phase: DeltaV = sqrt(3) * (rho * L / S) * In * cosPhi
  const deltaV = (Math.sqrt(3) * (rho * cableLength / cableSection) * nominalCurrent * powerFactor);
  const deltaVPercentage = (deltaV / voltage) * 100;

  // Check if deltaV > 4% (NBR 5410 max limit for terminals)
  let finalCableSection = cableSection;
  let finalDeltaVPercentage = deltaVPercentage;
  if (finalDeltaVPercentage > 4.0) {
    const sections = [2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150];
    for (const s of sections) {
      const dV = ((Math.sqrt(3) * (rho * cableLength / s) * nominalCurrent * powerFactor) / voltage) * 100;
      if (dV <= 4.0) {
        finalCableSection = s;
        finalDeltaVPercentage = dV;
        break;
      }
    }
  }

  // Recommended breaker: 1.15 to 1.25 * In
  const breakerRating = Math.ceil((nominalCurrent * 1.25) / 5) * 5;

  // Contactor sizing: for Direct/VFD In; for Star-Delta K1/K2 = In * 0.58; K3 = In * 0.33
  const k1Current = starterType === "star_delta" ? nominalCurrent * 0.58 : nominalCurrent;

  // Capacitor bank for PF 0.95
  const phi1 = Math.acos(powerFactor);
  const phi2 = Math.acos(0.95);
  const deltaQkVAr = powerKW * (Math.tan(phi1) - Math.tan(phi2));

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-teal-950/40 via-slate-900 to-slate-900 border border-teal-900/30 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Calculator className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Dimensionamento Eletrotécnico de Circuitos
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20 font-bold">
                NBR 5410 / NBR 17094
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Cálculo de corrente nominal e de partida, seção mínima de condutores por ampacidade e queda de tensão, disjuntores, contatores AC-3 e correção de FP.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md space-y-4 text-xs">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
            <Zap className="w-4 h-4 text-teal-400" /> Parâmetros de Entrada
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Potência (CV)</label>
              <input
                type="number"
                step="0.5"
                value={powerCV}
                onChange={(e) => setPowerCV(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Tensão (V)</label>
              <select
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              >
                <option value={220}>220 V</option>
                <option value={380}>380 V</option>
                <option value={440}>440 V</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Fator de Potência (cos φ)</label>
              <input
                type="number"
                step="0.01"
                value={powerFactor}
                onChange={(e) => setPowerFactor(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Rendimento (%)</label>
              <input
                type="number"
                step="0.1"
                value={efficiency}
                onChange={(e) => setEfficiency(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Comprimento do Cabo (m)</label>
              <input
                type="number"
                value={cableLength}
                onChange={(e) => setCableLength(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Temp. Ambiente (°C)</label>
              <input
                type="number"
                value={ambientTemp}
                onChange={(e) => setAmbientTemp(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Método de Partida</label>
              <select
                value={starterType}
                onChange={(e) => setStarterType(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="direct">Partida Direta</option>
                <option value="star_delta">Estrela-Triângulo</option>
                <option value="soft_starter">Soft-Starter</option>
                <option value="vfd">Inversor de Frequência</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Condutor</label>
              <select
                value={conductorMaterial}
                onChange={(e) => setConductorMaterial(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="copper">Cobre Eletrolítico</option>
                <option value="aluminum">Alumínio</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Results (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-5 text-xs">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Resultados do Dimensionamento
            </h3>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Corrente Nominal (In)</span>
                <p className="text-xl font-black text-blue-400">{nominalCurrent.toFixed(1)} A</p>
                <span className="text-[10px] text-slate-500">Potência: {powerKW.toFixed(1)} kW</span>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Corrente de Partida (Ip)</span>
                <p className="text-xl font-black text-amber-400">
                  {starterType === "star_delta"
                    ? (startingCurrent / 3).toFixed(1)
                    : starterType === "soft_starter"
                    ? (nominalCurrent * 3).toFixed(1)
                    : startingCurrent.toFixed(1)}{" "}
                  A
                </p>
                <span className="text-[10px] text-slate-500">Relação Ip/In = {startingRatio}</span>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Seção do Cabo Sugerida</span>
                <p className="text-xl font-black text-emerald-400">{finalCableSection} mm²</p>
                <span className="text-[10px] text-slate-500">Queda: {finalDeltaVPercentage.toFixed(2)}% (&lt; 4%)</span>
              </div>
            </div>

            {/* Component Recommendations */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Especificação dos Componentes no Painel CCM
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Disjuntor-Motor / Caixa Moldada</span>
                  <p className="text-sm font-bold text-white">Capacidade Mínima: {breakerRating} A</p>
                  <p className="text-[11px] text-slate-400">Coordenação Tipo 2 (Curva C ou D).</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Contatores de Força (AC-3)</span>
                  <p className="text-sm font-bold text-white">
                    {starterType === "star_delta"
                      ? `K1/K2: ${k1Current.toFixed(1)}A | K3: ${(nominalCurrent * 0.33).toFixed(1)}A`
                      : `K1 (Linha): ${nominalCurrent.toFixed(1)}A`}
                  </p>
                  <p className="text-[11px] text-slate-400">Categoria de emprego AC-3 (NBR IEC 60947-4-1).</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Ajuste do Relé Térmico</span>
                  <p className="text-sm font-bold text-white">
                    Faixa: {(nominalCurrent * 0.95).toFixed(1)}A - {(nominalCurrent * 1.05).toFixed(1)}A
                  </p>
                  <p className="text-[11px] text-slate-400">Ajustar exatamente em {nominalCurrent.toFixed(1)} A na placa.</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Banco de Capacitores (FP = 0,95)</span>
                  <p className="text-sm font-bold text-white">{Math.max(0, deltaQkVAr).toFixed(1)} kVAr</p>
                  <p className="text-[11px] text-slate-400">Compensação individual de reativos nos bornes.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
