import React, { useState } from "react";
import { LotoProcedure, Motor } from "../../types";
import {
  X,
  Printer,
  ShieldCheck,
  AlertOctagon,
  FileCheck,
  UserCheck,
  Calendar,
  Clock,
  HardHat,
  Zap,
  Save,
} from "lucide-react";

interface PteModalProps {
  isOpen: boolean;
  onClose: () => void;
  procedure: LotoProcedure | null;
  motor?: Motor | null;
  onSavePte?: (updatedProcedure: LotoProcedure) => void;
}

export const PteModal: React.FC<PteModalProps> = ({
  isOpen,
  onClose,
  procedure,
  motor,
  onSavePte,
}) => {
  if (!isOpen || !procedure) return null;

  const [pteNumber, setPteNumber] = useState(procedure.pteNumber || `PTE-NR10-${new Date().getFullYear()}-001`);
  const [padlockNumber, setPadlockNumber] = useState(procedure.padlockNumber || "LOTO-TAG-001");
  const [equipmentName, setEquipmentName] = useState(procedure.equipmentName || motor?.name || "Equipamento");
  const [panelTag, setPanelTag] = useState(procedure.panelTag || motor?.panelTag || "CCM-01");
  const [voltageLevel, setVoltageLevel] = useState(procedure.voltageLevel || `${motor?.nominalVoltage || 380}V Trifásico`);
  const [responsibleTechnician, setResponsibleTechnician] = useState(procedure.responsibleTechnician || "Eletricista NR-10");
  const [authorizingEngineer, setAuthorizingEngineer] = useState(procedure.authorizingEngineer || "Eng. Eletricista (CREA)");
  const [workScope, setWorkScope] = useState(procedure.notes || "Intervenção de manutenção eletromecânica preventiva/corretiva.");
  const [emissionDate, setEmissionDate] = useState(new Date().toISOString().split("T")[0]);
  const [validUntilTime, setValidUntilTime] = useState("18:00");
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: true,
  });

  const handleToggleStep = (stepNum: number) => {
    setCheckedSteps((prev) => ({ ...prev, [stepNum]: !prev[stepNum] }));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    const updated: LotoProcedure = {
      ...procedure,
      pteNumber,
      padlockNumber,
      equipmentName,
      panelTag,
      voltageLevel,
      responsibleTechnician,
      authorizingEngineer,
      notes: workScope,
    };
    if (onSavePte) {
      onSavePte(updated);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs overflow-y-auto printable-modal-overlay print:p-0">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[94vh] shadow-2xl flex flex-col overflow-hidden text-slate-100 printable-modal-container print:max-h-none print:overflow-visible">
        {/* Actions Bar (Not printed) */}
        <div className="print:hidden flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Permissão de Trabalho Especial (PTE) - NR-10 & LOTO</h3>
              <p className="text-[11px] text-slate-400">Documento Oficial de Bloqueio, Desenergização e Liberação Segura</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Gerar PDF</span>
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Alterações</span>
            </button>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Formal Printable Document Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-900 print:bg-white print:text-black space-y-6 text-xs">
          {/* Official Header */}
          <div className="border-2 border-slate-700 print:border-black rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/40 print:bg-white">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 print:text-black">
                <AlertOctagon className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 print:text-neutral-600 block">
                  Segurança Ocupacional & Engenharia Elétrica
                </span>
                <h1 className="text-base sm:text-lg font-black text-white print:text-black uppercase">
                  Permissão de Trabalho Especial (PTE) - NR-10
                </h1>
                <p className="text-[11px] text-slate-400 print:text-neutral-700">
                  Desenergização Controlada, Bloqueio Físico LOTO e Constatação de Tensão Zero
                </p>
              </div>
            </div>

            <div className="text-right flex flex-col items-end">
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase">Número do Registro</span>
              <input
                type="text"
                value={pteNumber}
                onChange={(e) => setPteNumber(e.target.value)}
                className="font-mono text-sm font-extrabold text-rose-400 print:text-red-700 bg-transparent border-b border-slate-700 print:border-black text-right outline-none"
              />
              <span className="text-[10px] text-slate-500 print:text-neutral-600 mt-1">
                Conforme item 10.5.1 da NR-10 (Portaria MTE 3.214)
              </span>
            </div>
          </div>

          {/* Identification Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border border-slate-800 print:border-neutral-300 rounded-xl p-4 bg-slate-950/20">
            <div>
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                Equipamento / TAG
              </span>
              <input
                type="text"
                value={`${procedure.motorTag} - ${equipmentName}`}
                onChange={(e) => setEquipmentName(e.target.value)}
                className="w-full bg-slate-800 print:bg-neutral-100 border border-slate-700 print:border-neutral-300 rounded-lg px-2.5 py-1.5 font-bold text-white print:text-black"
              />
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                Painel / CCM de Alimentação
              </span>
              <input
                type="text"
                value={panelTag}
                onChange={(e) => setPanelTag(e.target.value)}
                className="w-full bg-slate-800 print:bg-neutral-100 border border-slate-700 print:border-neutral-300 rounded-lg px-2.5 py-1.5 font-bold text-white print:text-black"
              />
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                Nível de Tensão & Cadeado LOTO
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voltageLevel}
                  onChange={(e) => setVoltageLevel(e.target.value)}
                  className="w-1/2 bg-slate-800 print:bg-neutral-100 border border-slate-700 print:border-neutral-300 rounded-lg px-2 py-1.5 font-bold text-blue-400 print:text-blue-800"
                />
                <input
                  type="text"
                  value={padlockNumber}
                  onChange={(e) => setPadlockNumber(e.target.value)}
                  className="w-1/2 bg-slate-800 print:bg-neutral-100 border border-slate-700 print:border-neutral-300 rounded-lg px-2 py-1.5 font-bold text-rose-400 print:text-red-700 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Scope of Work */}
          <div className="border border-slate-800 print:border-neutral-300 rounded-xl p-4 space-y-1.5">
            <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block">
              Descrição Detalhada do Escopo da Intervenção
            </span>
            <textarea
              rows={2}
              value={workScope}
              onChange={(e) => setWorkScope(e.target.value)}
              className="w-full bg-slate-800/80 print:bg-neutral-100 border border-slate-700 print:border-neutral-300 rounded-lg p-2.5 text-white print:text-black text-xs"
            />
          </div>

          {/* The 6 Mandatory Steps of NR-10 Item 10.5.1 */}
          <div className="border border-slate-800 print:border-neutral-300 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 print:border-neutral-300 pb-2">
              <h4 className="text-xs font-bold text-white print:text-black uppercase flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400 print:text-emerald-700" />
                Sequência Obrigatória de Desenergização (NR-10 item 10.5.1)
              </h4>
              <span className="text-[10px] text-slate-400 print:text-neutral-600">Checagem pré-intervenção</span>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  step: 1,
                  title: "a) Seccionamento Efetivo da Alimentação",
                  desc: "Abertura visível do disjuntor principal / seccionador sob carga no CCM.",
                },
                {
                  step: 2,
                  title: "b) Impedimento de Reenergização (LOTO)",
                  desc: "Instalação de garra bloqueadora (hasp) e cadeado pessoal com etiqueta de travamento mecânico.",
                },
                {
                  step: 3,
                  title: "c) Constatação da Ausência de Tensão (Test-Before-Touch)",
                  desc: "Medição com multímetro calibrado CAT IV (fase-fase e fase-terra = 0,0V) antes de tocar em qualquer parte condutora.",
                },
                {
                  step: 4,
                  title: "d) Instalação de Aterramento Temporário com Equipotencialização",
                  desc: "Curto-circuitar fases e aterrar quando exigido pelo nível de potência e tensão de operação.",
                },
                {
                  step: 5,
                  title: "e) Proteção dos Elementos Energizados Adjacentes",
                  desc: "Instalação de mantas isolantes e barreiras dielétricas contra partes energizadas próximas.",
                },
                {
                  step: 6,
                  title: "f) Sinalização e Delimitação da Área de Trabalho",
                  desc: "Isolamento do perímetro com cones, fita zebrada e placas 'HOMENS TRABALHANDO NA REDE'.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  onClick={() => handleToggleStep(item.step)}
                  className={`p-2.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                    checkedSteps[item.step]
                      ? "bg-emerald-950/20 border-emerald-800/40 print:bg-emerald-50 print:border-emerald-300"
                      : "bg-slate-800/40 border-slate-700/60 print:bg-neutral-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!!checkedSteps[item.step]}
                    onChange={() => {}}
                    className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <strong className="text-white print:text-black text-xs font-bold block">{item.title}</strong>
                    <p className="text-[11px] text-slate-300 print:text-neutral-700">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Required PPE */}
          <div className="border border-slate-800 print:border-neutral-300 rounded-xl p-4 space-y-2 bg-slate-950/20">
            <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase flex items-center gap-1.5">
              <HardHat className="w-3.5 h-3.5 text-amber-400" /> EPIs & EPCs Obrigatórios para Execução
            </span>
            <div className="flex flex-wrap gap-2 text-[10px]">
              {(procedure.requiredPPE || [
                "Vestimenta Risco 2 (ATPV 8 cal/cm²)",
                "Luvas de Borracha Isolante Classe 0 (1000V)",
                "Óculos UV / Protetor Facial",
                "Detector de Tensão CAT IV",
              ]).map((ppe, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-slate-800 print:bg-neutral-100 border border-slate-700 print:border-neutral-300 rounded-lg text-slate-200 print:text-black font-semibold"
                >
                  ✓ {ppe}
                </span>
              ))}
            </div>
          </div>

          {/* Signatures and Validity Period */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-800 print:border-neutral-400">
            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                  Eletricista Executante Responsável (NR-10)
                </span>
                <input
                  type="text"
                  value={responsibleTechnician}
                  onChange={(e) => setResponsibleTechnician(e.target.value)}
                  className="w-full bg-slate-800 print:bg-transparent border border-slate-700 print:border-b print:border-t-0 print:border-r-0 print:border-l-0 print:border-black rounded-lg px-2.5 py-1.5 font-bold text-white print:text-black"
                />
              </div>
              <div className="h-10 border-b border-dashed border-slate-600 print:border-black flex items-end justify-center text-[10px] text-slate-500 print:text-neutral-600">
                Assinatura do Executante
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                  Engenheiro / Responsável Técnico Autorizador (CREA)
                </span>
                <input
                  type="text"
                  value={authorizingEngineer}
                  onChange={(e) => setAuthorizingEngineer(e.target.value)}
                  className="w-full bg-slate-800 print:bg-transparent border border-slate-700 print:border-b print:border-t-0 print:border-r-0 print:border-l-0 print:border-black rounded-lg px-2.5 py-1.5 font-bold text-white print:text-black"
                />
              </div>
              <div className="h-10 border-b border-dashed border-slate-600 print:border-black flex items-end justify-center text-[10px] text-slate-500 print:text-neutral-600">
                Assinatura do Responsável Técnico
              </div>
            </div>
          </div>

          {/* Validity Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 print:text-neutral-700 pt-3 border-t border-slate-800 print:border-neutral-300">
            <div className="flex items-center gap-3">
              <span>Data de Emissão: <strong>{emissionDate}</strong></span>
              <span>•</span>
              <span>Válido até às: <strong>{validUntilTime}</strong></span>
            </div>
            <span className="text-[10px] text-slate-500 print:text-neutral-600">
              EletroGestão - Sistema Integrado de Segurança Elétrica NR-10
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
