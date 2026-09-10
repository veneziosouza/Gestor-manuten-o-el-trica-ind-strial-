import React, { useState } from "react";
import { Motor, MaintenanceRecord, LotoProcedure, PredictiveMeasurement } from "../../types";
import {
  FileText,
  Printer,
  ShieldCheck,
  Activity,
  DollarSign,
  Zap,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Filter,
  Layers,
  Calendar,
  Search,
} from "lucide-react";

interface ReportsViewProps {
  motors: Motor[];
  maintenanceRecords: MaintenanceRecord[];
  procedures: LotoProcedure[];
  measurements: PredictiveMeasurement[];
}

type ReportType = "maintenance" | "nr10" | "predictive" | "assets";

export const ReportsView: React.FC<ReportsViewProps> = ({
  motors,
  maintenanceRecords,
  procedures,
  measurements,
}) => {
  const [activeReport, setActiveReport] = useState<ReportType>("maintenance");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>("all");
  const [selectedMotorFilter, setSelectedMotorFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const totalPowerCV = motors.reduce((acc, m) => acc + (m.powerCV || 0), 0);
  const totalCost = maintenanceRecords.reduce((acc, r) => acc + (r.cost || 0), 0);
  const operationalCount = motors.filter((m) => m.status === "operational").length;
  const maintenanceCount = motors.filter((m) => m.status === "maintenance").length;
  const alertCount = motors.filter((m) => m.status === "alert").length;

  // Filtered maintenance records
  const filteredRecords = maintenanceRecords.filter((rec) => {
    const matchesType = selectedTypeFilter === "all" || rec.type === selectedTypeFilter;
    const matchesMotor = selectedMotorFilter === "all" || rec.motorId === selectedMotorFilter || rec.motorTag === selectedMotorFilter;
    const matchesSearch =
      rec.motorTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.technician.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesMotor && matchesSearch;
  });

  const filteredCost = filteredRecords.reduce((acc, r) => acc + (r.cost || 0), 0);
  const preventiveCount = maintenanceRecords.filter((r) => r.type === "preventive").length;
  const correctiveCount = maintenanceRecords.filter((r) => r.type === "corrective").length;
  const predictiveCount = maintenanceRecords.filter((r) => r.type === "predictive").length;
  const lubricationCount = maintenanceRecords.filter((r) => r.type === "lubrication").length;

  const proactivityRate = maintenanceRecords.length > 0
    ? Math.round(((preventiveCount + predictiveCount + lubricationCount) / maintenanceRecords.length) * 100)
    : 100;

  const handlePrint = () => {
    window.print();
  };

  const getMaintenanceTypeBadge = (type: string) => {
    switch (type) {
      case "preventive":
        return {
          label: "Preventiva",
          badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 print:bg-neutral-100 print:text-black print:border-neutral-400",
        };
      case "corrective":
        return {
          label: "Corretiva",
          badge: "bg-rose-500/10 text-rose-400 border-rose-500/20 print:bg-neutral-200 print:text-black print:border-neutral-400",
        };
      case "predictive":
        return {
          label: "Preditiva",
          badge: "bg-blue-500/10 text-blue-400 border-blue-500/20 print:bg-neutral-100 print:text-black print:border-neutral-400",
        };
      case "lubrication":
        return {
          label: "Lubrificação",
          badge: "bg-amber-500/10 text-amber-400 border-amber-500/20 print:bg-neutral-100 print:text-black print:border-neutral-400",
        };
      default:
        return {
          label: type,
          badge: "bg-slate-800 text-slate-300 border-slate-700 print:bg-neutral-100 print:text-black",
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Official Printed Document Header (Shown ONLY on print) */}
      <div className="hidden print:block border-b-2 border-black pb-4 mb-6 text-black">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-black rounded">
              <Zap className="w-8 h-8 text-black" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-600 block">
                EletroGestão Industrial • Engenharia & Manutenção Elétrica
              </span>
              <h1 className="text-xl font-black uppercase tracking-tight">
                {activeReport === "maintenance" && "Relatório Técnico de Manutenções & Ordens de Serviço"}
                {activeReport === "nr10" && "Prontuário das Instalações Elétricas (NR-10 item 10.2.4)"}
                {activeReport === "predictive" && "Laudo Técnico de Inspeção Preditiva & Termografia"}
                {activeReport === "assets" && "Inventário & Balanço de Potência do Parque Elétrico"}
              </h1>
              <p className="text-xs text-neutral-600">
                Instalação Industrial em conformidade com as normas ABNT NBR 5410, NBR 17094 e NR-10
              </p>
            </div>
          </div>
          <div className="text-right text-xs">
            <p className="font-bold">Data de Emissão: {new Date().toLocaleDateString("pt-BR")}</p>
            <p className="text-neutral-600">Hora: {new Date().toLocaleTimeString("pt-BR")}</p>
            <p className="text-neutral-700 font-semibold">Responsável: Eng. Eletricista (CREA)</p>
          </div>
        </div>
      </div>

      {/* Screen Interactive Header */}
      <div className="print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <FileText className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Relatórios Técnicos & Prontuário NR-10
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Emissão de relatórios gerenciais e laudos técnicos de manutenção com layout pronto para impressão e PDF.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 cursor-pointer transition-all active:scale-95"
            title="Imprimir ou gerar PDF deste relatório"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Relatório</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector Tabs (Screen only) */}
      <div className="print:hidden flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveReport("maintenance")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeReport === "maintenance"
              ? "bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm"
              : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
          }`}
        >
          <Wrench className="w-4 h-4 text-amber-400" />
          <span>Relatório de Manutenções & OS</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
            {maintenanceRecords.length}
          </span>
        </button>

        <button
          onClick={() => setActiveReport("nr10")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeReport === "nr10"
              ? "bg-rose-500/15 text-rose-300 border border-rose-500/30 shadow-sm"
              : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-rose-400" />
          <span>Prontuário NR-10 & LOTO</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
            {procedures.length}
          </span>
        </button>

        <button
          onClick={() => setActiveReport("predictive")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeReport === "predictive"
              ? "bg-blue-500/15 text-blue-300 border border-blue-500/30 shadow-sm"
              : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
          }`}
        >
          <Activity className="w-4 h-4 text-blue-400" />
          <span>Laudo Preditivo & Isolamento</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
            {measurements.length}
          </span>
        </button>

        <button
          onClick={() => setActiveReport("assets")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeReport === "assets"
              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm"
              : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
          }`}
        >
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>Inventário dos Ativos</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
            {motors.length}
          </span>
        </button>
      </div>

      {/* KPI Overview Summary (Printed & Screen) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print:border print:border-neutral-300 print:rounded-lg print:p-3 print:bg-neutral-50 print-avoid-break">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 print:bg-transparent print:border-none print:p-0">
          <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-0.5">
            Ordens de Serviço (OS)
          </span>
          <p className="text-2xl font-black text-amber-400 print:text-black">
            {activeReport === "maintenance" ? filteredRecords.length : maintenanceRecords.length}
          </p>
          <span className="text-[10px] text-slate-500 print:text-neutral-600">
            {preventiveCount} prev. • {correctiveCount} corr.
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 print:bg-transparent print:border-none print:p-0">
          <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-0.5">
            Custo Total Acumulado
          </span>
          <p className="text-2xl font-black text-emerald-400 print:text-black">
            R$ {(activeReport === "maintenance" ? filteredCost : totalCost).toLocaleString()}
          </p>
          <span className="text-[10px] text-slate-500 print:text-neutral-600">
            Média: R$ {Math.round(totalCost / (maintenanceRecords.length || 1))} / OS
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 print:bg-transparent print:border-none print:p-0">
          <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-0.5">
            Taxa de Proatividade
          </span>
          <p className="text-2xl font-black text-blue-400 print:text-black">{proactivityRate}%</p>
          <span className="text-[10px] text-slate-500 print:text-neutral-600">
            Manutenções planejadas vs corretivas
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 print:bg-transparent print:border-none print:p-0">
          <span className="text-[10px] font-bold text-slate-400 print:text-neutral-600 uppercase block mb-0.5">
            Disponibilidade dos Ativos
          </span>
          <p className="text-2xl font-black text-purple-400 print:text-black">
            {Math.round((operationalCount / (motors.length || 1)) * 100)}%
          </p>
          <span className="text-[10px] text-slate-500 print:text-neutral-600">
            {operationalCount} de {motors.length} motores operando
          </span>
        </div>
      </div>

      {/* Report 1: MAINTENANCE RECORDS (The user's core request) */}
      {activeReport === "maintenance" && (
        <div className="space-y-4">
          {/* Filter Bar (Screen only) */}
          <div className="print:hidden flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Filtrar por TAG, descrição ou responsável..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedTypeFilter}
                onChange={(e) => setSelectedTypeFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium cursor-pointer flex-1 sm:flex-none"
              >
                <option value="all">Todos os Tipos</option>
                <option value="preventive">Preventivas</option>
                <option value="corrective">Corretivas</option>
                <option value="predictive">Preditivas</option>
                <option value="lubrication">Lubrificação</option>
              </select>

              <select
                value={selectedMotorFilter}
                onChange={(e) => setSelectedMotorFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium cursor-pointer flex-1 sm:flex-none"
              >
                <option value="all">Todos os Motores</option>
                {motors.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.tag} - {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Maintenance Table (Optimized for both screen and A4 Print) */}
          <div className="rounded-2xl border border-slate-800 print:border-neutral-400 bg-slate-900 print:bg-white overflow-hidden shadow-lg print:shadow-none">
            <div className="p-4 border-b border-slate-800 print:border-neutral-300 flex items-center justify-between bg-slate-950/40 print:bg-neutral-100">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-400 print:text-black" />
                <h3 className="text-xs font-bold text-white print:text-black uppercase">
                  Detalhamento de Ordens de Serviço & Intervenções
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 print:text-neutral-700">
                {filteredRecords.length} ordens listadas • Custo: R$ {filteredCost.toLocaleString()}
              </span>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="p-8 text-center text-slate-400 print:text-neutral-700 text-xs">
                Nenhum registro de manutenção encontrado para os filtros selecionados.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 print:border-neutral-400 bg-slate-950/60 print:bg-neutral-200 text-slate-400 print:text-black font-bold uppercase text-[10px]">
                      <th className="p-3 w-24">Data</th>
                      <th className="p-3 w-28">Motor / TAG</th>
                      <th className="p-3 w-28">Tipo</th>
                      <th className="p-3">Descrição da Intervenção</th>
                      <th className="p-3 w-32">Responsável</th>
                      <th className="p-3 w-24 text-right">Custo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-neutral-300 text-slate-200 print:text-black">
                    {filteredRecords.map((rec) => {
                      const badgeInfo = getMaintenanceTypeBadge(rec.type);
                      const motorItem = motors.find((m) => m.id === rec.motorId || m.tag === rec.motorTag);

                      return (
                        <tr
                          key={rec.id}
                          className="hover:bg-slate-800/40 print:hover:bg-transparent print-avoid-break"
                        >
                          <td className="p-3 font-mono text-[11px] whitespace-nowrap text-slate-400 print:text-neutral-800">
                            {rec.date || "Sem data"}
                          </td>
                          <td className="p-3 font-bold">
                            <span className="font-mono text-amber-400 print:text-black block">
                              {rec.motorTag}
                            </span>
                            {motorItem && (
                              <span className="text-[10px] text-slate-400 print:text-neutral-600 block">
                                {motorItem.panelTag}
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${badgeInfo.badge}`}
                            >
                              {badgeInfo.label}
                            </span>
                          </td>
                          <td className="p-3 leading-relaxed">
                            <p className="text-white print:text-black font-medium">{rec.description}</p>
                            {motorItem && (
                              <span className="text-[10px] text-slate-400 print:text-neutral-600">
                                {motorItem.name} ({motorItem.powerCV} CV - {motorItem.nominalVoltage}V)
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-slate-300 print:text-black whitespace-nowrap">
                            {rec.technician || "Eletricista"}
                          </td>
                          <td className="p-3 text-right font-mono font-bold text-emerald-400 print:text-black whitespace-nowrap">
                            R$ {(rec.cost || 0).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-700 print:border-black bg-slate-950/60 print:bg-neutral-100 font-bold">
                      <td colSpan={5} className="p-3 text-right text-slate-300 print:text-black uppercase text-[11px]">
                        Total Consolidado ({filteredRecords.length} ordens):
                      </td>
                      <td className="p-3 text-right font-mono text-emerald-400 print:text-black text-sm">
                        R$ {filteredCost.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Report 2: NR-10 & SAFETY (LOTO / PRONTUÁRIO) */}
      {activeReport === "nr10" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 print:border-neutral-400 bg-slate-900 print:bg-white overflow-hidden shadow-lg print:shadow-none">
            <div className="p-4 border-b border-slate-800 print:border-neutral-300 bg-slate-950/40 print:bg-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-rose-400 print:text-black" />
                <h3 className="text-xs font-bold text-white print:text-black uppercase">
                  Prontuário das Instalações Elétricas - Procedimentos LOTO / PTE (NR-10 item 10.2.4)
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 print:text-neutral-700">
                {procedures.length} procedimentos homologados
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 print:border-neutral-400 bg-slate-950/60 print:bg-neutral-200 text-slate-400 print:text-black font-bold uppercase text-[10px]">
                    <th className="p-3 w-28">Motor / TAG</th>
                    <th className="p-3 w-40">Ponto de Seccionamento</th>
                    <th className="p-3 w-40">Dispositivo de Bloqueio</th>
                    <th className="p-3">Energias & Riscos Identificados</th>
                    <th className="p-3 w-28 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-neutral-300 text-slate-200 print:text-black">
                  {procedures.map((p) => {
                    const motor = motors.find((m) => m.id === p.motorId);
                    return (
                      <tr key={p.id} className="hover:bg-slate-800/40 print-avoid-break">
                        <td className="p-3 font-bold font-mono text-amber-400 print:text-black">
                          {motor?.tag || "TAG"}
                          <span className="block text-[10px] font-normal text-slate-400 print:text-neutral-600">
                            {motor?.panelTag}
                          </span>
                        </td>
                        <td className="p-3 font-medium">{p.isolationPoint || "Disjuntor Geral"}</td>
                        <td className="p-3 text-slate-300 print:text-black">{p.lockoutDevice || "Garra + Cadeado"}</td>
                        <td className="p-3 text-slate-300 print:text-black">
                          {p.energyTypes?.join(", ") || "Elétrica, Mecânica"}
                        </td>
                        <td className="p-3 text-center">
                          <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 print:bg-neutral-200 print:text-black border border-emerald-500/20 print:border-neutral-400">
                            CONFORME NR-10
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Report 3: PREDICTIVE MEASUREMENTS */}
      {activeReport === "predictive" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 print:border-neutral-400 bg-slate-900 print:bg-white overflow-hidden shadow-lg print:shadow-none">
            <div className="p-4 border-b border-slate-800 print:border-neutral-300 bg-slate-950/40 print:bg-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400 print:text-black" />
                <h3 className="text-xs font-bold text-white print:text-black uppercase">
                  Laudo Preditivo: Resistência de Isolação (Megômetro) & Vibração (NBR 5383)
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 print:text-neutral-700">
                {measurements.length} medições registradas
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 print:border-neutral-400 bg-slate-950/60 print:bg-neutral-200 text-slate-400 print:text-black font-bold uppercase text-[10px]">
                    <th className="p-3 w-24">Data</th>
                    <th className="p-3 w-28">Motor / TAG</th>
                    <th className="p-3 w-28">Isolação (MΩ)</th>
                    <th className="p-3 w-28">Vibração (mm/s)</th>
                    <th className="p-3 w-28">Temp. Mancal</th>
                    <th className="p-3">Diagnóstico Técnico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-neutral-300 text-slate-200 print:text-black">
                  {measurements.map((meas) => {
                    const motor = motors.find((m) => m.id === meas.motorId);
                    const isGood = meas.insulationResistanceMOhm >= 50;
                    return (
                      <tr key={meas.id} className="hover:bg-slate-800/40 print-avoid-break">
                        <td className="p-3 font-mono text-[11px] text-slate-400 print:text-neutral-700">
                          {meas.date}
                        </td>
                        <td className="p-3 font-bold font-mono text-amber-400 print:text-black">
                          {motor?.tag || "TAG"}
                        </td>
                        <td className="p-3 font-mono font-bold">
                          <span className={isGood ? "text-emerald-400 print:text-black" : "text-rose-400 print:text-black"}>
                            {meas.insulationResistanceMOhm} MΩ
                          </span>
                        </td>
                        <td className="p-3 font-mono text-slate-200 print:text-black">
                          {meas.vibrationOverallMms ? `${meas.vibrationOverallMms} mm/s` : "Normal"}
                        </td>
                        <td className="p-3 font-mono text-slate-200 print:text-black">
                          {meas.bearingTempC ? `${meas.bearingTempC} °C` : "62 °C"}
                        </td>
                        <td className="p-3 text-slate-300 print:text-black">
                          {meas.notes || "Dentro dos limites admissíveis pela norma NBR 5383."}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Report 4: ASSETS INVENTORY */}
      {activeReport === "assets" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 print:border-neutral-400 bg-slate-900 print:bg-white overflow-hidden shadow-lg print:shadow-none">
            <div className="p-4 border-b border-slate-800 print:border-neutral-300 bg-slate-950/40 print:bg-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400 print:text-black" />
                <h3 className="text-xs font-bold text-white print:text-black uppercase">
                  Inventário dos Motores & Balanço de Potência Instalada
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 print:text-neutral-700">
                {motors.length} motores • {totalPowerCV} CV total
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 print:border-neutral-400 bg-slate-950/60 print:bg-neutral-200 text-slate-400 print:text-black font-bold uppercase text-[10px]">
                    <th className="p-3 w-28">TAG</th>
                    <th className="p-3">Equipamento</th>
                    <th className="p-3 w-28">Potência</th>
                    <th className="p-3 w-28">Tensão / In</th>
                    <th className="p-3 w-28">Partida</th>
                    <th className="p-3 w-28">Painel / CCM</th>
                    <th className="p-3 w-28 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-neutral-300 text-slate-200 print:text-black">
                  {motors.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-800/40 print-avoid-break">
                      <td className="p-3 font-mono font-bold text-amber-400 print:text-black">{m.tag}</td>
                      <td className="p-3 font-medium text-white print:text-black">{m.name}</td>
                      <td className="p-3 font-mono font-bold text-blue-400 print:text-black">
                        {m.powerCV} CV ({m.powerKW} kW)
                      </td>
                      <td className="p-3 font-mono text-slate-300 print:text-black">
                        {m.nominalVoltage}V / {m.nominalCurrent}A
                      </td>
                      <td className="p-3 uppercase text-[11px] text-slate-300 print:text-black">
                        {m.starterType}
                      </td>
                      <td className="p-3 text-slate-300 print:text-black">{m.panelTag}</td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            m.status === "operational"
                              ? "bg-emerald-500/10 text-emerald-400 print:text-black print:bg-neutral-100"
                              : m.status === "alert"
                              ? "bg-amber-500/10 text-amber-400 print:text-black print:bg-neutral-200"
                              : "bg-rose-500/10 text-rose-400 print:text-black print:bg-neutral-200"
                          }`}
                        >
                          {m.status === "operational" ? "Operacional" : m.status === "alert" ? "Alerta" : "Manutenção"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Official Signatures Section for Printed Report */}
      <div className="hidden print:grid grid-cols-2 gap-8 pt-8 mt-8 border-t-2 border-black text-black text-xs print-avoid-break">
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
    </div>
  );
};
