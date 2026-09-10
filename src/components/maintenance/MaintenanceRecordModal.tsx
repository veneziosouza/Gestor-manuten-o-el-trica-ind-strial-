import React, { useState } from "react";
import { MaintenanceRecord, Motor, MaintenanceType } from "../../types";
import { X, Save, Wrench } from "lucide-react";

interface MaintenanceRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  motors: Motor[];
  onSave: (record: MaintenanceRecord) => void;
  initialRecord?: MaintenanceRecord | null;
}

export const MaintenanceRecordModal: React.FC<MaintenanceRecordModalProps> = ({
  isOpen,
  onClose,
  motors,
  onSave,
  initialRecord,
}) => {
  const [motorId, setMotorId] = useState(initialRecord?.motorId || motors[0]?.id || "");
  const [type, setType] = useState<MaintenanceType>(initialRecord?.type || "preventive");
  const [date, setDate] = useState(initialRecord?.date || new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState(initialRecord?.description || "");
  const [technician, setTechnician] = useState(initialRecord?.technician || "");
  const [cost, setCost] = useState(initialRecord?.cost || 0);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selMotor = motors.find((m) => m.id === motorId);
    const newRecord: MaintenanceRecord = {
      id: initialRecord?.id || `mnt-${Date.now()}`,
      motorId,
      motorTag: selMotor?.tag || "TAG",
      type,
      date,
      description,
      technician,
      cost: Number(cost),
    };
    onSave(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-400" />
            {initialRecord ? "Editar Ordem de Manutenção" : "Registrar Manutenção"}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Equipamento *</label>
            <select
              value={motorId}
              onChange={(e) => setMotorId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
            >
              {motors.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.tag} - {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Tipo de Ordem</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MaintenanceType)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="preventive">Preventiva Programada</option>
                <option value="corrective">Corretiva</option>
                <option value="predictive">Preditiva</option>
                <option value="lubrication">Lubrificação</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Data da Intervenção</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Descrição do Serviço Realizado</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ex: Substituição de rolamentos 6208 dianteiro e 6207 traseiro com engraxe Polyrex EM. Teste a vazio concluído com sucesso."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Eletricista / Técnico</label>
              <input
                type="text"
                value={technician}
                onChange={(e) => setTechnician(e.target.value)}
                placeholder="ex: João Silva"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Custo Total (R$)</label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-300 hover:text-white bg-slate-800 rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 font-bold text-white bg-amber-600 hover:bg-amber-500 rounded-xl"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Registro</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
