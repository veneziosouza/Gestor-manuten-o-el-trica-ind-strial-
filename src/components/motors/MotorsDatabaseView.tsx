import React, { useState } from "react";
import { Motor, ElectricalComponent, MaintenanceRecord, EquipmentCategory, MotorStatus } from "../../types";
import { MotorDetailModal } from "./MotorDetailModal";
import { MotorFormModal } from "./MotorFormModal";
import { ComponentFormModal } from "./ComponentFormModal";
import { getCategoryInfo, EQUIPMENT_CATEGORIES } from "./equipmentHelpers";
import {
  Zap,
  Search,
  Filter,
  Plus,
  Activity,
  ShieldCheck,
  Cpu,
  FileText,
  BookOpen,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  ChevronRight,
  Clock,
  Layers,
  Thermometer,
  Gauge,
} from "lucide-react";

interface MotorsDatabaseViewProps {
  motors: Motor[];
  components: ElectricalComponent[];
  maintenanceRecords: MaintenanceRecord[];
  onSaveMotor: (motor: Motor) => void;
  onDeleteMotor: (motorId: string) => void;
  onSaveComponent: (component: ElectricalComponent) => void;
  onDeleteComponent: (componentId: string) => void;
  onNavigateToDiagram: (motorId?: string) => void;
  onNavigateToLoto: (motorId?: string) => void;
  onNavigateToDiagnostic: (motorId?: string) => void;
}

export const MotorsDatabaseView: React.FC<MotorsDatabaseViewProps> = ({
  motors,
  components,
  maintenanceRecords,
  onSaveMotor,
  onDeleteMotor,
  onSaveComponent,
  onDeleteComponent,
  onNavigateToDiagram,
  onNavigateToLoto,
  onNavigateToDiagnostic,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedMotorForDetail, setSelectedMotorForDetail] = useState<Motor | null>(null);
  const [isMotorFormOpen, setIsMotorFormOpen] = useState(false);
  const [editingMotor, setEditingMotor] = useState<Motor | null>(null);
  const [isComponentFormOpen, setIsComponentFormOpen] = useState(false);
  const [componentTargetMotorId, setComponentTargetMotorId] = useState<string>("");

  // Filters
  const filteredMotors = motors.filter((motor) => {
    const matchesSearch =
      motor.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      motor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      motor.panelTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      motor.area.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === "all" || motor.status === selectedStatus;
    const matchesCategory = selectedCategory === "all" || motor.category === selectedCategory;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const operationalCount = motors.filter((m) => m.status === "operational").length;
  const alertCount = motors.filter((m) => m.status === "alert").length;
  const maintenanceCount = motors.filter((m) => m.status === "maintenance").length;
  const avgHealth = Math.round(motors.reduce((acc, m) => acc + (m.healthIndex || 0), 0) / (motors.length || 1));

  return (
    <div className="space-y-6">
      {/* Top Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Equipamentos</span>
            <p className="text-2xl font-extrabold text-white mt-1">{motors.length}</p>
            <span className="text-[10px] text-slate-500">{operationalCount} operacionais</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Saúde Média</span>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">{avgHealth}%</p>
            <span className="text-[10px] text-slate-500">Parque industrial</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Equipamentos em Alerta</span>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">{alertCount}</p>
            <span className="text-[10px] text-slate-500">Requer inspeção</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Em Manutenção</span>
            <p className="text-2xl font-extrabold text-rose-400 mt-1">{maintenanceCount}</p>
            <span className="text-[10px] text-slate-500">Com bloqueio LOTO</span>
          </div>
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Filters and Add */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Buscar por TAG (ex: MTR-101), nome, área ou painel CCM..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800/80 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto text-xs pb-1 md:pb-0">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium"
          >
            <option value="all">Todos os Status</option>
            <option value="operational">Operacional</option>
            <option value="alert">Alerta</option>
            <option value="maintenance">Em Manutenção</option>
            <option value="stopped">Parado / Standby</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium"
          >
            <option value="all">Todas Categorias</option>
            <option value="motor">Motores Elétricos</option>
            <option value="pump">Bombas</option>
            <option value="fan">Ventiladores / Exaustores</option>
            <option value="compressor">Compressores</option>
          </select>

          <button
            onClick={() => {
              setEditingMotor(null);
              setIsMotorFormOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-900/30 whitespace-nowrap cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Equipamento</span>
          </button>
        </div>
      </div>

      {/* Motors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMotors.map((motor) => {
          const catInfo = getCategoryInfo(motor.category);
          const motorComps = components.filter((c) => c.motorId === motor.id);

          return (
            <div
              key={motor.id}
              className="bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-slate-700 p-5 flex flex-col justify-between transition-all hover:shadow-xl group"
            >
              <div>
                {/* Header of Card */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-lg border border-blue-500/20">
                        {motor.tag}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${catInfo.colorClass}`}>
                        {catInfo.label}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1.5 line-clamp-1" title={motor.name}>
                      {motor.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">{motor.area}</p>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                      motor.status === "operational"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : motor.status === "alert"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        : motor.status === "maintenance"
                        ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        : "bg-slate-500/10 text-slate-400 border-slate-500/20"
                    }`}
                  >
                    {motor.status === "operational"
                      ? "Operacional"
                      : motor.status === "alert"
                      ? "Alerta"
                      : motor.status === "maintenance"
                      ? "Manutenção"
                      : "Parado"}
                  </span>
                </div>

                {/* Main Specs Box */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs mb-3">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Potência</span>
                    <strong className="text-white font-bold">{motor.powerCV} CV</strong>
                    <span className="text-[10px] text-slate-400 block">{motor.powerKW} kW</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Tensão / In</span>
                    <strong className="text-blue-400 font-bold">{motor.nominalVoltage}V</strong>
                    <span className="text-[10px] text-slate-300 block">{motor.nominalCurrent} A</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Partida</span>
                    <strong className="text-white text-[11px] block truncate">
                      {motor.starterType === "star_delta"
                        ? "Estrela-Triâng."
                        : motor.starterType === "vfd"
                        ? "Inversor (VFD)"
                        : motor.starterType === "soft_starter"
                        ? "Soft-Starter"
                        : "Direta"}
                    </strong>
                    <span className="text-[10px] text-slate-400 block">{motor.rpm} RPM</span>
                  </div>
                </div>

                {/* Location & Health */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Painel CCM:</span>
                    <span className="font-mono text-slate-200 font-bold">{motor.panelTag}</span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Activity className="w-3 h-3 text-emerald-400" /> Saúde do Ativo
                      </span>
                      <strong className={`font-bold ${
                        motor.healthIndex > 85 ? "text-emerald-400" : motor.healthIndex > 70 ? "text-amber-400" : "text-rose-400"
                      }`}>
                        {motor.healthIndex}%
                      </strong>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          motor.healthIndex > 85 ? "bg-emerald-500" : motor.healthIndex > 70 ? "bg-amber-500" : "bg-rose-500"
                        }`}
                        style={{ width: `${motor.healthIndex}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedMotorForDetail(motor)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Ficha Técnica</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedMotorForDetail(motor)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                    title="Ver Manuais e Fotos de Placa"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onNavigateToDiagram(motor.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300"
                    title="Ver Diagrama Elétrico"
                  >
                    <Zap className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onNavigateToLoto(motor.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 hover:text-rose-300"
                    title="Procedimento LOTO e Emitir PTE"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onNavigateToDiagnostic(motor.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-400 hover:text-purple-300"
                    title="Diagnóstico com IA"
                  >
                    <Cpu className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      setEditingMotor(motor);
                      setIsMotorFormOpen(true);
                    }}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                    title="Editar Equipamento"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Deseja excluir o motor ${motor.tag} e seus registros?`)) {
                        onDeleteMotor(motor.id);
                      }
                    }}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/30 text-slate-500 hover:text-rose-400"
                    title="Excluir Equipamento"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Modal */}
      <MotorDetailModal
        isOpen={!!selectedMotorForDetail}
        onClose={() => setSelectedMotorForDetail(null)}
        motor={selectedMotorForDetail}
        components={components}
        maintenanceRecords={maintenanceRecords}
        onOpenAddComponent={(mId) => {
          setComponentTargetMotorId(mId);
          setIsComponentFormOpen(true);
        }}
        onDeleteComponent={onDeleteComponent}
        onOpenDiagnosticWithMotor={(m) => onNavigateToDiagnostic(m.id)}
        onOpenLotoWithMotor={(m) => onNavigateToLoto(m.id)}
      />

      {/* New / Edit Motor Modal */}
      <MotorFormModal
        isOpen={isMotorFormOpen}
        onClose={() => setIsMotorFormOpen(false)}
        onSave={onSaveMotor}
        initialMotor={editingMotor}
      />

      {/* Component Form Modal */}
      <ComponentFormModal
        isOpen={isComponentFormOpen}
        onClose={() => setIsComponentFormOpen(false)}
        motorId={componentTargetMotorId}
        onSave={onSaveComponent}
      />
    </div>
  );
};
