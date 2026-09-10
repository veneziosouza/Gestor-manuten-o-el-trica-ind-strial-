import React, { useState, useEffect } from "react";
import { Motor, ElectricalComponent, DiagnosticResult } from "../../types";
import { AttachmentStorageService } from "../../services/AttachmentStorageService";
import {
  Cpu,
  Sparkles,
  AlertTriangle,
  ShieldAlert,
  Wrench,
  CheckCircle2,
  FileText,
  Activity,
  Zap,
  BookOpen,
  Send,
  Loader2,
  HelpCircle,
  Thermometer,
  Gauge,
} from "lucide-react";

interface DiagnosticAIAssistantProps {
  motors: Motor[];
  components: ElectricalComponent[];
  initialMotorId?: string;
  onNavigateToLoto?: (motorId: string) => void;
}

export const DiagnosticAIAssistant: React.FC<DiagnosticAIAssistantProps> = ({
  motors,
  components,
  initialMotorId,
  onNavigateToLoto,
}) => {
  const [selectedMotorId, setSelectedMotorId] = useState<string>(initialMotorId || motors[0]?.id || "");
  const [symptoms, setSymptoms] = useState("");
  const [currentR, setCurrentR] = useState<string>("");
  const [currentS, setCurrentS] = useState<string>("");
  const [currentT, setCurrentT] = useState<string>("");
  const [temperature, setTemperature] = useState<string>("");
  const [vibration, setVibration] = useState<string>("");
  const [insulation, setInsulation] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [activeAttachmentsCount, setActiveAttachmentsCount] = useState(0);

  const selectedMotor = motors.find((m) => m.id === selectedMotorId);
  const motorComponents = components.filter((c) => c.motorId === selectedMotorId);

  // Sync inputs when selected motor changes
  useEffect(() => {
    if (selectedMotor) {
      setCurrentR(selectedMotor.measurements?.currentR?.toString() || selectedMotor.nominalCurrent.toString());
      setCurrentS(selectedMotor.measurements?.currentS?.toString() || selectedMotor.nominalCurrent.toString());
      setCurrentT(selectedMotor.measurements?.currentT?.toString() || selectedMotor.nominalCurrent.toString());
      setTemperature(selectedMotor.measurements?.temperatureCelsius?.toString() || "62");
      setVibration(selectedMotor.measurements?.vibrationRMS?.toString() || "1.8");
      setInsulation(selectedMotor.measurements?.insulationResistanceMOhm?.toString() || "850");

      // Check attachments
      AttachmentStorageService.getAttachmentsByEquipment(selectedMotor.id).then((atts) => {
        const active = atts.filter((a) => a.isConsultedByAI !== false);
        setActiveAttachmentsCount(active.length);
      });
    }
  }, [selectedMotorId, selectedMotor]);

  const handleRunDiagnostic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMotor) return;

    setIsLoading(true);
    setResult(null);

    try {
      // Gather attachments
      const attachments = await AttachmentStorageService.getAttachmentsByEquipment(selectedMotor.id);
      const activeAtts = attachments.filter((a) => a.isConsultedByAI !== false);

      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          motor: selectedMotor,
          components: motorComponents,
          symptoms,
          measurements: {
            currentR: parseFloat(currentR) || selectedMotor.nominalCurrent,
            currentS: parseFloat(currentS) || selectedMotor.nominalCurrent,
            currentT: parseFloat(currentT) || selectedMotor.nominalCurrent,
            temperatureCelsius: parseFloat(temperature) || 60,
            vibrationRMS: parseFloat(vibration) || 1.5,
            insulationResistanceMOhm: parseFloat(insulation) || 500,
          },
          manuals: activeAtts.map((a) => ({
            title: a.title,
            category: a.category,
            summary: a.aiSummary,
            tags: a.tags,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Falha na comunicação com o serviço de diagnóstico.");
      }

      const data: DiagnosticResult = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error("Diagnostic error:", err);
      // Fallback rule-based diagnostic if server/gemini is unreachable
      const inCurrent = selectedMotor.nominalCurrent;
      const cR = parseFloat(currentR) || inCurrent;
      const cS = parseFloat(currentS) || inCurrent;
      const cT = parseFloat(currentT) || inCurrent;
      const maxCurrent = Math.max(cR, cS, cT);
      const minCurrent = Math.min(cR, cS, cT);
      const unbalance = ((maxCurrent - minCurrent) / ((cR + cS + cT) / 3)) * 100;
      const vib = parseFloat(vibration) || 1.5;
      const ins = parseFloat(insulation) || 500;

      let probableCause = "Operação com parâmetros dentro da curva de estabilidade normal.";
      let severity: "BAIXA" | "MÉDIA" | "ALTA" | "CRÍTICA" = "BAIXA";
      const actionPlan: string[] = [];

      if (unbalance > 10) {
        probableCause = `Desequilíbrio de corrente severo (${unbalance.toFixed(1)}%) entre fases, indicando possível problema no contator, cabo oxidado ou subtensão monofásica.`;
        severity = "ALTA";
        actionPlan.push("Executar bloqueio LOTO no CCM antes de abrir a tampa da gaveta.");
        actionPlan.push("Medir resistência de contato nos polos do contator de potência e disjuntor.");
        actionPlan.push("Conferir aperto dos terminais na caixa de ligação do motor.");
      } else if (maxCurrent > inCurrent * 1.15) {
        probableCause = `Sobrecarga contínua de ${(maxCurrent - inCurrent).toFixed(1)}A acima da corrente nominal de placa (${inCurrent}A).`;
        severity = "ALTA";
        actionPlan.push("Verificar emperramento mecânico na carga acoplada (bomba/redutor/rolamento).");
        actionPlan.push("Conferir ajuste térmico do relé ou rampa do inversor de frequência.");
      } else if (vib > 4.5) {
        probableCause = `Nível de vibração elevado (${vib} mm/s - ISO 10816 Zona C), apontando desgaste inicial de rolamento ou desbalanceamento rotativo.`;
        severity = "MÉDIA";
        actionPlan.push("Inspecionar lubrificação dos mancais e verificar folga axial.");
        actionPlan.push("Programar análise espectral FFT detalhada de vibração.");
      } else if (ins < 10) {
        probableCause = `Resistência de isolamento crítica (${ins} MΩ) abaixo do limite seguro da NBR 5383 (< 20 MΩ). Risco iminente de queima do enrolamento.`;
        severity = "CRÍTICA";
        actionPlan.push("Desenergizar imediatamente e aplicar bloqueio físico LOTO.");
        actionPlan.push("Desconectar cabos e medir enrolamento individualmente para isolar defeito.");
      } else {
        actionPlan.push("Manter rotina de inspeção preditiva semestral.");
        actionPlan.push("Conferir se a ventilação e aletas do motor estão livres de poeira.");
      }

      setResult({
        probableCause,
        severityLevel: severity,
        safetyWarning: "ATENÇÃO NR-10: Nenhuma intervenção deve ser realizada sem o devido bloqueio físico (LOTO) e constatação de ausência de tensão.",
        immediateSafetyInstructions: [
          "Aplicar cadeado e etiqueta de bloqueio na manopla do disjuntor correspondente.",
          "Verificar ausência de tensão com multímetro calibrado CAT IV antes de tocar nos bornes.",
        ],
        fieldActionPlan: actionPlan,
        preventiveRecommendations: [
          "Reapertar conexões elétricas com torquímetro calibrado a cada 6 meses.",
          "Monitorar tendência térmica por câmera termográfica infravermelha.",
        ],
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-purple-950/40 via-slate-900 to-slate-900 border border-purple-900/30 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Cpu className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Assistente de Diagnóstico Elétrico com IA
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
                Gemini Industrial Engine
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Análise cruzada de grandezas elétricas (I, V, T, Vibração RMS, Isolação MΩ), componentes instalados no CCM e manuais de inversores/placas indexados.
            </p>
          </div>
        </div>

        {selectedMotor && (
          <div className="flex items-center gap-2 text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>{activeAttachmentsCount} manual(is) na IA</span>
            </span>
          </div>
        )}
      </div>

      {/* Main Grid: Inputs on Left, Results on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Inputs (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md space-y-4 text-xs">
          <form onSubmit={handleRunDiagnostic} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Selecione o Equipamento em Análise *
              </label>
              <select
                value={selectedMotorId}
                onChange={(e) => setSelectedMotorId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-bold text-xs"
              >
                {motors.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.tag} - {m.name} ({m.powerCV} CV, {m.nominalCurrent}A)
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Motor Summary */}
            {selectedMotor && (
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-[11px] space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-500">Painel / Gaveta:</span>
                  <strong className="text-slate-200">{selectedMotor.panelTag}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Corrente Nominal (In):</span>
                  <strong className="text-blue-400">{selectedMotor.nominalCurrent} A</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tipo de Partida:</span>
                  <strong className="text-slate-200">
                    {selectedMotor.starterType === "star_delta"
                      ? "Estrela-Triângulo"
                      : selectedMotor.starterType === "vfd"
                      ? "Inversor WEG CFW"
                      : selectedMotor.starterType === "soft_starter"
                      ? "Soft-Starter SSW"
                      : "Partida Direta"}
                  </strong>
                </div>
              </div>
            )}

            {/* Symptoms Input */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Sintomas Observados em Campo / Código de Falha
              </label>
              <textarea
                rows={3}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="ex: Disjuntor-motor desarmou após 5 minutos. Apresentou vibração elevada e zumbido característico. Inversor acusou falha F006."
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-500 text-xs focus:ring-1 focus:ring-purple-500"
              />
            </div>

            {/* Field Measurements */}
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-slate-400 uppercase">
                Medições Operacionais de Campo
              </label>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Fase R (A)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={currentR}
                    onChange={(e) => setCurrentR(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Fase S (A)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={currentS}
                    onChange={(e) => setCurrentS(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Fase T (A)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={currentT}
                    onChange={(e) => setCurrentT(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Temp. Carcaça (°C)</span>
                  <input
                    type="number"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-amber-400 font-mono font-bold"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Vibração (mm/s)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={vibration}
                    onChange={(e) => setVibration(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Isolamento (MΩ)</span>
                  <input
                    type="number"
                    value={insulation}
                    onChange={(e) => setInsulation(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-emerald-400 font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 text-white font-bold rounded-xl shadow-lg shadow-purple-900/30 transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analisando com Inteligência Artificial...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Gerar Diagnóstico Técnico</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Area: Results Display (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {isLoading ? (
            <div className="p-12 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-3">
              <Loader2 className="w-10 h-10 text-purple-400 animate-spin mx-auto" />
              <h3 className="text-sm font-bold text-white">Processando Diagnóstico Eletrotécnico</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Correlacionando medições, histórico de manutenção, esquemas de partida e manuais técnicos para calcular a causa raiz e procedimentos seguros de campo.
              </p>
            </div>
          ) : result ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-5 text-xs">
              {/* Severity & Probable Cause Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Causa Raiz Mais Provável</span>
                  <h3 className="text-sm font-extrabold text-white leading-relaxed">{result.probableCause}</h3>
                </div>

                <span
                  className={`text-xs font-black px-3.5 py-1.5 rounded-xl border shrink-0 ${
                    result.severityLevel === "CRÍTICA"
                      ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                      : result.severityLevel === "ALTA"
                      ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                      : result.severityLevel === "MÉDIA"
                      ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                      : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                  }`}
                >
                  GRAVIDADE: {result.severityLevel}
                </span>
              </div>

              {/* Safety Warning */}
              {result.safetyWarning && (
                <div className="p-3.5 bg-rose-950/30 border border-rose-800/40 rounded-xl text-rose-300 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-bold text-rose-200 block">Alerta Obrigatório NR-10 / LOTO:</strong>
                    <p className="text-[11px] leading-relaxed mt-0.5">{result.safetyWarning}</p>
                  </div>
                </div>
              )}

              {/* Step by Step Field Action Plan */}
              {result.fieldActionPlan && result.fieldActionPlan.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-purple-400" /> Plano de Ação Imediato em Campo
                  </h4>
                  <div className="space-y-2">
                    {result.fieldActionPlan.map((action, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start gap-3"
                      >
                        <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold text-[10px] shrink-0">
                          {idx + 1}
                        </span>
                        <p className="text-slate-200 text-xs leading-relaxed">{action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Manual Citations */}
              {result.manualCitations && result.manualCitations.length > 0 && (
                <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-800/30 space-y-2">
                  <h4 className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-blue-400" /> Referências do Manual & Parâmetros
                  </h4>
                  <div className="space-y-1.5 text-[11px]">
                    {result.manualCitations.map((cit, idx) => (
                      <div key={idx} className="text-slate-300">
                        <strong className="text-white">{cit.documentTitle}:</strong>{" "}
                        {cit.parameterOrSection && <span className="font-mono text-blue-400 font-bold">[{cit.parameterOrSection}] </span>}
                        <span>{cit.relevance}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Preventive Recommendations */}
              {result.preventiveRecommendations && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Recomendações Preventivas & Preditivas
                  </h4>
                  <ul className="space-y-1 pl-5 list-disc text-slate-300 text-xs">
                    {result.preventiveRecommendations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                {onNavigateToLoto && selectedMotor && (
                  <button
                    onClick={() => onNavigateToLoto(selectedMotor.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs"
                  >
                    <ShieldAlert className="w-4 h-4" /> Emitir Bloqueio LOTO / PTE
                  </button>
                )}
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-bold"
                >
                  Imprimir Laudo de Diagnóstico
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-3">
              <Cpu className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-300">Aguardando Parâmetros para Diagnóstico</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Selecione o motor industrial no painel à esquerda, insira os sintomas ou medições elétricas obtidas com alicate amperímetro e multímetro, e clique em "Gerar Diagnóstico Técnico".
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
