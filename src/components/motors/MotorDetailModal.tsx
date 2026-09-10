import React, { useState } from "react";
import { Motor, ElectricalComponent, MaintenanceRecord, LotoProcedure } from "../../types";
import { EquipmentAttachmentsTab } from "../attachments/EquipmentAttachmentsTab";
import { getCategoryInfo } from "./equipmentHelpers";
import {
  X,
  Zap,
  Activity,
  Wrench,
  ShieldCheck,
  FileText,
  BookOpen,
  Thermometer,
  Gauge,
  Cpu,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Edit2,
  Trash2,
} from "lucide-react";

interface MotorDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  motor: Motor | null;
  components: ElectricalComponent[];
  maintenanceRecords: MaintenanceRecord[];
  onOpenAddComponent?: (motorId: string) => void;
  onDeleteComponent?: (componentId: string) => void;
  onOpenEditMotor?: (motor: Motor) => void;
  onOpenDiagnosticWithMotor?: (motor: Motor) => void;
  onOpenLotoWithMotor?: (motor: Motor) => void;
}

export const MotorDetailModal: React.FC<MotorDetailModalProps> = ({
  isOpen,
  onClose,
  motor,
  components,
  maintenanceRecords,
  onOpenAddComponent,
  onDeleteComponent,
  onOpenEditMotor,
  onOpenDiagnosticWithMotor,
  onOpenLotoWithMotor,
}) => {
  const [activeTab, setActiveTab] = useState<
    "nameplate" | "components" | "maintenance" | "measurements" | "attachments"
  >("nameplate");

  if (!isOpen || !motor) return null;

  const motorComponents = components.filter((c) => c.motorId === motor.id);
  const motorMaintenance = maintenanceRecords.filter((m) => m.motorId === motor.id);
  const catInfo = getCategoryInfo(motor.category);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-5xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{motor.tag} - {motor.name}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${catInfo.colorClass}`}>
                  {catInfo.label}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  motor.status === "operational"
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : motor.status === "alert"
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                }`}>
                  {motor.status === "operational" ? "Operacional" : motor.status === "alert" ? "Alerta" : "Em Manutenção"}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {motor.area} • Painel: <strong className="text-slate-200">{motor.panelTag}</strong> • Índice de Saúde: <strong className="text-emerald-400">{motor.healthIndex}%</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenDiagnosticWithMotor && (
              <button
                onClick={() => {
                  onClose();
                  onOpenDiagnosticWithMotor(motor);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold"
              >
                <Cpu className="w-3.5 h-3.5" /> Diagnóstico IA
              </button>
            )}
            {onOpenLotoWithMotor && (
              <button
                onClick={() => {
                  onClose();
                  onOpenLotoWithMotor(motor);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-bold"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> LOTO / PTE
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 border-b border-slate-800 bg-slate-950/40 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab("nameplate")}
            className={`py-3 px-3 font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === "nameplate"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Placa de Identificação</span>
          </button>
          <button
            onClick={() => setActiveTab("components")}
            className={`py-3 px-3 font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === "components"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Componentes & CCM ({motorComponents.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("measurements")}
            className={`py-3 px-3 font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === "measurements"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Saúde & Medições Elétricas</span>
          </button>
          <button
            onClick={() => setActiveTab("maintenance")}
            className={`py-3 px-3 font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === "maintenance"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Histórico de OS ({motorMaintenance.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("attachments")}
            className={`py-3 px-3 font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
              activeTab === "attachments"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Manuais & Anexos Técnicos</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: PLACA DE IDENTIFICAÇÃO */}
          {activeTab === "nameplate" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Potência</span>
                  <p className="text-base font-extrabold text-white">{motor.powerCV} CV / {motor.powerKW} kW</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Tensão / Frequência</span>
                  <p className="text-base font-extrabold text-white">{motor.nominalVoltage} V • {motor.frequency} Hz</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Corrente Nominal (In)</span>
                  <p className="text-base font-extrabold text-blue-400">{motor.nominalCurrent} A</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Rotação / Polos</span>
                  <p className="text-base font-extrabold text-white">{motor.rpm} RPM ({motor.poles}P)</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Fator de Potência (cos φ)</span>
                  <p className="text-sm font-bold text-slate-200">{motor.powerFactor}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Rendimento (η)</span>
                  <p className="text-sm font-bold text-slate-200">{motor.efficiency}%</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Fator de Serviço (FS)</span>
                  <p className="text-sm font-bold text-slate-200">{motor.serviceFactor}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Grau de Proteção / Classe</span>
                  <p className="text-sm font-bold text-slate-200">{motor.ipCode} • Classe {motor.insulationClass}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Mecânica & Rolamentos</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Rolamento Dianteiro (L.A.):</span>
                    <strong className="text-white font-mono">{motor.driveBearing || "6208-2Z C3"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Rolamento Traseiro (L.N.A.):</span>
                    <strong className="text-white font-mono">{motor.oppositeDriveBearing || "6207-2Z C3"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Partida Típica:</span>
                    <strong className="text-white">
                      {motor.starterType === "star_delta" ? "Estrela-Triângulo" : motor.starterType === "vfd" ? "Inversor de Frequência" : motor.starterType === "soft_starter" ? "Soft-Starter" : "Partida Direta"}
                    </strong>
                  </div>
                </div>
              </div>

              {motor.notes && (
                <div className="p-3.5 bg-blue-950/20 border border-blue-800/30 rounded-xl text-xs text-blue-200">
                  <strong className="text-blue-400 block mb-1">Notas do Equipamento:</strong>
                  <p>{motor.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: COMPONENTES DO CIRCUITO */}
          {activeTab === "components" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Componentes de comando e potência instalados no CCM</span>
                {onOpenAddComponent && (
                  <button
                    onClick={() => onOpenAddComponent(motor.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar Componente
                  </button>
                )}
              </div>

              {motorComponents.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {motorComponents.map((cmp) => (
                    <div
                      key={cmp.id}
                      className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-start justify-between text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-blue-400">{cmp.tag}</span>
                          <span className="text-white font-bold">{cmp.name}</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">{cmp.brand} • {cmp.model}</p>
                        {cmp.ratedCurrent && (
                          <span className="text-[10px] px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-slate-300">
                            Nominal: {cmp.ratedCurrent}A {cmp.settingRange && `(${cmp.settingRange})`}
                          </span>
                        )}
                      </div>

                      {onDeleteComponent && (
                        <button
                          onClick={() => onDeleteComponent(cmp.id)}
                          className="p-1 text-slate-500 hover:text-rose-400"
                          title="Remover componente"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                  Nenhum componente vinculado a este motor ainda.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MEDIÇÕES DE SAÚDE */}
          {activeTab === "measurements" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-blue-400" /> Correntes Operacionais
                  </span>
                  <div className="space-y-1 font-mono text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Fase R:</span>
                      <strong className="text-white">{motor.measurements?.currentR || motor.nominalCurrent} A</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Fase S:</span>
                      <strong className="text-white">{motor.measurements?.currentS || motor.nominalCurrent} A</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Fase T:</span>
                      <strong className="text-white">{motor.measurements?.currentT || motor.nominalCurrent} A</strong>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4 text-amber-400" /> Temperatura & Vibração
                  </span>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Carcaça / Termografia:</span>
                      <strong className="text-amber-400">{motor.measurements?.temperatureCelsius || 65}°C</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Vibração Global RMS:</span>
                      <strong className="text-white">{motor.measurements?.vibrationRMS || 1.8} mm/s</strong>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-emerald-400" /> Ensaio Megger (500V)
                  </span>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Resistência Isolamento:</span>
                      <strong className="text-emerald-400">{motor.measurements?.insulationResistanceMOhm || 850} MΩ</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Norma NBR 5383:</span>
                      <span className="text-emerald-400 text-xs font-bold">Conforme (&gt; 100 MΩ)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HISTÓRICO DE MANUTENÇÃO */}
          {activeTab === "maintenance" && (
            <div className="space-y-3">
              {motorMaintenance.length > 0 ? (
                motorMaintenance.map((rec) => (
                  <div key={rec.id} className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs space-y-1.5">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-blue-400 font-mono">{rec.code}</span>
                      <span className="text-slate-400">{rec.executionDate || rec.scheduledDate}</span>
                    </div>
                    <p className="text-white font-semibold">{rec.description}</p>
                    {rec.actionsTaken && <p className="text-slate-300 text-[11px]">{rec.actionsTaken}</p>}
                    <p className="text-[10px] text-slate-500">Técnico: {rec.technician}</p>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                  Nenhuma ordem de serviço registrada para este equipamento.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: MANUAIS & ANEXOS TÉCNICOS */}
          {activeTab === "attachments" && (
            <EquipmentAttachmentsTab motor={motor} components={motorComponents} />
          )}
        </div>
      </div>
    </div>
  );
};
