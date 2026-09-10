import React, { useState } from "react";
import { MaintenanceRecord, Motor } from "../../types";
import { MaintenanceRecordModal } from "./MaintenanceRecordModal";
import { WorkOrderPrintModal } from "./WorkOrderPrintModal";
import {
  Wrench,
  Search,
  Plus,
  Calendar,
  DollarSign,
  User,
  Filter,
  CheckCircle2,
  Trash2,
  Printer,
  FileText,
} from "lucide-react";

interface MaintenanceHistoryViewProps {
  records: MaintenanceRecord[];
  motors: Motor[];
  onSaveRecord: (record: MaintenanceRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export const MaintenanceHistoryView: React.FC<MaintenanceHistoryViewProps> = ({
  records,
  motors,
  onSaveRecord,
  onDeleteRecord,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MaintenanceRecord | null>(null);
  const [printingWorkOrder, setPrintingWorkOrder] = useState<MaintenanceRecord | null>(null);

  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.motorTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.technician.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === "all" || r.type === selectedType;
    return matchesSearch && matchesType;
  });

  const totalCost = records.reduce((acc, r) => acc + (r.cost || 0), 0);
  const filteredCost = filteredRecords.reduce((acc, r) => acc + (r.cost || 0), 0);

  const handlePrintReport = () => {
    window.print();
  };

  const getMaintenanceTypeLabel = (type: string) => {
    switch (type) {
      case "preventive":
        return "Preventiva";
      case "corrective":
        return "Corretiva";
      case "predictive":
        return "Preditiva";
      case "lubrication":
        return "Lubrificação";
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      {/* Official Print-Only Report Header */}
      <div className="hidden print:block border-b-2 border-black pb-4 mb-4 text-black">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-600 block">
              Engenharia & Manutenção Elétrica Industrial
            </span>
            <h1 className="text-xl font-black uppercase tracking-tight">
              Relatório Geral de Manutenções & Ordens de Serviço (OS)
            </h1>
            <p className="text-xs text-neutral-600">
              Conformidade com Prontuário NR-10 (item 10.2.4) e ABNT NBR 5410 / NBR 17094
            </p>
          </div>
          <div className="text-right text-xs">
            <p className="font-bold">Data de Emissão: {new Date().toLocaleDateString("pt-BR")}</p>
            <p className="text-neutral-600">Total de Registros: {filteredRecords.length}</p>
            <p className="font-bold text-neutral-800">Custo Total: R$ {filteredCost.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Screen Top Banner */}
      <div className="print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Wrench className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Histórico de Manutenções & Ordens de Serviço (OS)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Registro completo de intervenções preventivas, corretivas e preditivas realizadas no parque elétrico.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700">
            Custo Acumulado: <strong className="text-emerald-400">R$ {totalCost.toLocaleString()}</strong>
          </span>

          <button
            onClick={handlePrintReport}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
            title="Imprimir Relatório Completo de Manutenções"
          >
            <Printer className="w-4 h-4 text-indigo-400" />
            <span>Imprimir Relatório</span>
          </button>

          <button
            onClick={() => {
              setEditingRecord(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Ordem de Serviço</span>
          </button>
        </div>
      </div>

      {/* Search & Filter (Screen only) */}
      <div className="print:hidden flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Buscar por TAG, serviço realizado ou técnico responsável..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500"
          />
        </div>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium w-full sm:w-auto cursor-pointer"
        >
          <option value="all">Todos os Tipos</option>
          <option value="preventive">Preventiva Programada</option>
          <option value="corrective">Corretiva</option>
          <option value="predictive">Preditiva</option>
          <option value="lubrication">Lubrificação</option>
        </select>
      </div>

      {/* Records List */}
      <div className="space-y-3">
        {filteredRecords.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400 print:bg-white print:text-black">
            Nenhuma ordem de manutenção encontrada para os filtros selecionados.
          </div>
        ) : (
          filteredRecords.map((rec) => {
            const motorItem = motors.find((m) => m.id === rec.motorId || m.tag === rec.motorTag);

            return (
              <div
                key={rec.id}
                className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs print:bg-white print:text-black print:border-neutral-300 print:rounded-none print:p-3 print-avoid-break"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-amber-400 print:text-black bg-amber-500/10 print:bg-neutral-200 px-2.5 py-0.5 rounded-lg border border-amber-500/20 print:border-neutral-400">
                      {rec.motorTag}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 print:bg-neutral-100 text-slate-300 print:text-neutral-800 border border-slate-700 print:border-neutral-300">
                      {getMaintenanceTypeLabel(rec.type)}
                    </span>
                    <span className="text-slate-400 print:text-neutral-600 text-[11px] flex items-center gap-1">
                      <Calendar className="w-3 h-3 print:text-black" /> {rec.date || "Sem data"}
                    </span>
                    {motorItem && (
                      <span className="text-slate-500 print:text-neutral-600 text-[11px]">
                        • {motorItem.name} ({motorItem.powerCV} CV - {motorItem.panelTag})
                      </span>
                    )}
                  </div>

                  <p className="text-white print:text-black text-xs font-medium leading-relaxed">
                    {rec.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 print:text-neutral-700">
                    <span>
                      Técnico: <strong className="text-slate-200 print:text-black">{rec.technician || "Não informado"}</strong>
                    </span>
                    {rec.cost ? (
                      <span>
                        Custo: <strong className="text-emerald-400 print:text-black">R$ {rec.cost.toLocaleString()}</strong>
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center print:hidden">
                  <button
                    onClick={() => setPrintingWorkOrder(rec)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-[11px] font-bold cursor-pointer transition-colors"
                    title="Imprimir Ordem de Serviço Individual (OS)"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Imprimir OS</span>
                  </button>

                  <button
                    onClick={() => {
                      if (confirm("Deseja excluir esta OS?")) {
                        onDeleteRecord(rec.id);
                      }
                    }}
                    className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                    title="Excluir Registro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Official Signatures Section for Printed Report */}
      <div className="hidden print:grid grid-cols-2 gap-8 pt-8 mt-6 border-t-2 border-black text-black text-xs print-avoid-break">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-600 block mb-1">
            Supervisor de Manutenção Elétrica
          </span>
          <p className="font-bold">EletroGestão Industrial</p>
          <div className="h-12 border-b border-dashed border-black flex items-end justify-center text-[10px] text-neutral-600 pb-1">
            Assinatura do Responsável
          </div>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-600 block mb-1">
            Engenheiro Eletricista Responsável
          </span>
          <p className="font-bold">Engenharia de Instalações (CREA / NR-10)</p>
          <div className="h-12 border-b border-dashed border-black flex items-end justify-center text-[10px] text-neutral-600 pb-1">
            Visto & Homologação Técnica
          </div>
        </div>
      </div>

      {/* Maintenance Record Modal (Create/Edit) */}
      <MaintenanceRecordModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        motors={motors}
        onSave={onSaveRecord}
        initialRecord={editingRecord}
      />

      {/* Work Order Print Modal (Single OS) */}
      {printingWorkOrder && (
        <WorkOrderPrintModal
          record={printingWorkOrder}
          motor={motors.find((m) => m.id === printingWorkOrder.motorId || m.tag === printingWorkOrder.motorTag)}
          onClose={() => setPrintingWorkOrder(null)}
        />
      )}
    </div>
  );
};

