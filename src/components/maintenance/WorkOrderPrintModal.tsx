import React from "react";
import { MaintenanceRecord, Motor } from "../../types";
import {
  Printer,
  X,
  Wrench,
  CheckCircle2,
  Calendar,
  Zap,
  ShieldAlert,
  Clock,
  DollarSign,
  UserCheck,
} from "lucide-react";

interface WorkOrderPrintModalProps {
  record: MaintenanceRecord | null;
  motor?: Motor;
  onClose: () => void;
}

export const WorkOrderPrintModal: React.FC<WorkOrderPrintModalProps> = ({
  record,
  motor,
  onClose,
}) => {
  if (!record) return null;

  const handlePrint = () => {
    window.print();
  };

  const getMaintenanceTypeLabel = (type: string) => {
    switch (type) {
      case "preventive":
        return "Preventiva Programada";
      case "corrective":
        return "Corretiva Emergencial";
      case "predictive":
        return "Preditiva / Inspeção";
      case "lubrication":
        return "Lubrificação e Mancais";
      default:
        return type;
    }
  };

  const osCode = record.code || `OS-${record.date ? record.date.replace(/-/g, "") : "2026"}-${record.id.slice(-4).toUpperCase()}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs overflow-y-auto printable-modal-overlay print:p-0">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[94vh] shadow-2xl flex flex-col overflow-hidden text-slate-100 printable-modal-container print:max-h-none print:overflow-visible">
        {/* Actions Bar (Screen only - Not printed) */}
        <div className="print:hidden flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Ordem de Serviço (OS) de Manutenção Elétrica</h3>
              <p className="text-[11px] text-slate-400">Documento Oficial para Execução em Campo e Arquivo no Prontuário</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Salvar PDF</span>
            </button>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-900 print:bg-white print:text-black space-y-6 text-xs print:p-0 print:overflow-visible">
          {/* Header */}
          <div className="border-2 border-slate-700 print:border-black rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/40 print:bg-white">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 print:text-black">
                <Zap className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 print:text-neutral-600 block">
                  Engenharia & Manutenção Elétrica Industrial
                </span>
                <h1 className="text-base sm:text-lg font-black text-white print:text-black uppercase">
                  Ordem de Serviço de Manutenção (OS)
                </h1>
                <p className="text-[11px] text-slate-400 print:text-neutral-700">
                  Em conformidade com as normas NBR 5410, NBR 17094 e NR-10
                </p>
              </div>
            </div>

            <div className="text-right border-t sm:border-t-0 sm:border-l border-slate-800 print:border-black pt-2 sm:pt-0 sm:pl-4">
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block">Código da OS</span>
              <span className="font-mono text-base font-black text-amber-400 print:text-black block">{osCode}</span>
              <span className="text-[10px] text-slate-400 print:text-neutral-600 mt-1 block">
                Data: <strong>{record.date || record.scheduledDate || "2026-09-03"}</strong>
              </span>
            </div>
          </div>

          {/* Equipment & Service Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border border-slate-800 print:border-neutral-400 rounded-xl p-4 bg-slate-950/20 print:bg-neutral-50">
            <div>
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                Equipamento / TAG
              </span>
              <div className="font-bold text-white print:text-black text-sm flex items-center gap-1.5">
                <span className="font-mono px-2 py-0.5 rounded bg-slate-800 print:bg-neutral-200 text-amber-400 print:text-black">
                  {record.motorTag}
                </span>
                <span>{motor?.name || "Motor de Indução Trifásico"}</span>
              </div>
              <span className="text-[10px] text-slate-400 print:text-neutral-600 mt-1 block">
                Gaveta/CCM: <strong>{motor?.panelTag || "CCM-01 / Gaveta 03"}</strong>
              </span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                Tipo de Intervenção
              </span>
              <div className="inline-block font-bold text-blue-400 print:text-black px-2.5 py-1 rounded bg-blue-500/10 print:bg-neutral-200 border border-blue-500/20 print:border-neutral-300">
                {getMaintenanceTypeLabel(record.type)}
              </div>
              <span className="text-[10px] text-slate-400 print:text-neutral-600 mt-1 block">
                Prioridade: <strong>{record.type === "corrective" ? "ALTA / EMERGENCIAL" : "PROGRAMADA"}</strong>
              </span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                Responsável Técnico
              </span>
              <div className="font-bold text-white print:text-black">{record.technician || "Eletricista Industrial"}</div>
              <span className="text-[10px] text-slate-400 print:text-neutral-600 mt-1 block">
                Custo do Serviço: <strong className="text-emerald-400 print:text-black">R$ {(record.cost || 0).toLocaleString()}</strong>
              </span>
            </div>
          </div>

          {/* Technical Specs of Equipment */}
          {motor && (
            <div className="border border-slate-800 print:border-neutral-400 rounded-xl p-4 space-y-2 bg-slate-950/20 print:bg-white">
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block border-b border-slate-800 print:border-neutral-300 pb-1">
                Dados Técnicos de Placa do Ativo (NBR 17094)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
                <div>
                  <span className="text-slate-400 print:text-neutral-600">Potência:</span>{" "}
                  <strong className="text-white print:text-black">{motor.powerCV} CV ({motor.powerKW} kW)</strong>
                </div>
                <div>
                  <span className="text-slate-400 print:text-neutral-600">Tensão / In:</span>{" "}
                  <strong className="text-white print:text-black">{motor.nominalVoltage}V / {motor.nominalCurrent}A</strong>
                </div>
                <div>
                  <span className="text-slate-400 print:text-neutral-600">Partida:</span>{" "}
                  <strong className="text-white print:text-black uppercase">{motor.starterType}</strong>
                </div>
                <div>
                  <span className="text-slate-400 print:text-neutral-600">Rolamentos:</span>{" "}
                  <strong className="text-white print:text-black">{motor.driveBearing || "6208"} / {motor.oppositeDriveBearing || "6207"}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Description of Service */}
          <div className="border border-slate-800 print:border-neutral-400 rounded-xl p-4 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block">
              Descrição do Serviço / Falha / Ações Executadas
            </span>
            <div className="bg-slate-800/60 print:bg-neutral-50 border border-slate-700 print:border-neutral-300 rounded-lg p-3 text-slate-200 print:text-black text-xs leading-relaxed whitespace-pre-wrap">
              {record.description || "Nenhum detalhe descritivo registrado."}
            </div>
          </div>

          {/* Safety & Mandatory Checklist */}
          <div className="border border-slate-800 print:border-neutral-400 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 print:border-neutral-300 pb-2">
              <h4 className="text-xs font-bold text-white print:text-black uppercase flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-400 print:text-black" />
                Segurança & Procedimento Obrigatório NR-10
              </h4>
              <span className="text-[10px] text-slate-400 print:text-neutral-600">Checagem de desenergização e EPIs</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div className="flex items-center gap-2 p-2 rounded bg-slate-800/40 print:bg-neutral-50 border border-slate-700/60 print:border-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 print:text-black shrink-0" />
                <span className="text-slate-200 print:text-black">Desenergização do CCM e bloqueio mecânico (LOTO)</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded bg-slate-800/40 print:bg-neutral-50 border border-slate-700/60 print:border-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 print:text-black shrink-0" />
                <span className="text-slate-200 print:text-black">Constatação de ausência de tensão com multímetro CAT IV</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded bg-slate-800/40 print:bg-neutral-50 border border-slate-700/60 print:border-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 print:text-black shrink-0" />
                <span className="text-slate-200 print:text-black">Uso de EPIs dielétricos e vestimenta antichama NR-10</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded bg-slate-800/40 print:bg-neutral-50 border border-slate-700/60 print:border-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 print:text-black shrink-0" />
                <span className="text-slate-200 print:text-black">Reaperto com torquímetro e ensaio de isolamento pré-partida</span>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-slate-800 print:border-neutral-400">
            <div>
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                Eletricista / Técnico Executante
              </span>
              <p className="font-bold text-white print:text-black">{record.technician || "Eletricista Industrial"}</p>
              <div className="h-12 border-b border-dashed border-slate-600 print:border-black flex items-end justify-center text-[10px] text-slate-500 print:text-neutral-600 pb-1">
                Assinatura do Executante
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-1">
                Engenharia / Supervisão de Manutenção
              </span>
              <p className="font-bold text-white print:text-black">Eng. Responsável Técnico (CREA)</p>
              <div className="h-12 border-b border-dashed border-slate-600 print:border-black flex items-end justify-center text-[10px] text-slate-500 print:text-neutral-600 pb-1">
                Homologação e Baixa da OS
              </div>
            </div>
          </div>

          {/* Footer of Work Order */}
          <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 print:text-neutral-700 pt-3 border-t border-slate-800 print:border-neutral-300">
            <span>EletroGestão • Sistema de Engenharia e Manutenção Elétrica Industrial</span>
            <span className="text-[10px] text-slate-500 print:text-neutral-600">
              Impresso em {new Date().toLocaleString("pt-BR")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
