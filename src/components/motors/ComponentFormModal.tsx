import React, { useState } from "react";
import { ElectricalComponent, ComponentType } from "../../types";
import { X, Save, Layers } from "lucide-react";

interface ComponentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  motorId: string;
  onSave: (component: ElectricalComponent) => void;
  initialComponent?: ElectricalComponent | null;
}

export const ComponentFormModal: React.FC<ComponentFormModalProps> = ({
  isOpen,
  onClose,
  motorId,
  onSave,
  initialComponent,
}) => {
  const [tag, setTag] = useState(initialComponent?.tag || "");
  const [name, setName] = useState(initialComponent?.name || "");
  const [type, setType] = useState<ComponentType>(initialComponent?.type || "contactor");
  const [brand, setBrand] = useState(initialComponent?.brand || "WEG");
  const [model, setModel] = useState(initialComponent?.model || "");
  const [ratedCurrent, setRatedCurrent] = useState(initialComponent?.ratedCurrent || 32);
  const [settingRange, setSettingRange] = useState(initialComponent?.settingRange || "");
  const [status, setStatus] = useState<"ok" | "warning" | "defective">(initialComponent?.status || "ok");
  const [notes, setNotes] = useState(initialComponent?.notes || "");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const componentData: ElectricalComponent = {
      id: initialComponent?.id || `cmp-${Date.now()}`,
      motorId,
      tag,
      name,
      type,
      brand,
      model,
      ratedCurrent: Number(ratedCurrent),
      settingRange,
      status,
      notes,
    };
    onSave(componentData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400" />
            {initialComponent ? "Editar Componente Elétrico" : "Novo Componente do Circuito"}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">TAG (ex: K1, DJ-1) *</label>
              <input
                type="text"
                required
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Nome do Dispositivo *</label>
              <input
                type="text"
                required
                placeholder="ex: Contator Triângulo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Tipo de Dispositivo</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ComponentType)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="circuit_breaker">Disjuntor / Disjuntor-Motor</option>
                <option value="contactor">Contator de Potência</option>
                <option value="thermal_relay">Relé Térmico / Sobrecarga</option>
                <option value="vfd">Inversor de Frequência (VFD)</option>
                <option value="soft_starter">Soft-Starter</option>
                <option value="fuse">Fusível de Proteção</option>
                <option value="transformer">Transformador de Comando</option>
                <option value="surge_protector">DPS Protetor de Surto</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Fabricante</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="ex: WEG, Schneider, Siemens"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Modelo Comercial</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="CWM32 / GV2"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Corrente (A)</label>
              <input
                type="number"
                value={ratedCurrent}
                onChange={(e) => setRatedCurrent(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Ajuste (ex: 20-25A)</label>
              <input
                type="text"
                value={settingRange}
                onChange={(e) => setSettingRange(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
            >
              <option value="ok">Normal / Em Operação</option>
              <option value="warning">Atenção / Próximo ao Limite</option>
              <option value="defective">Defeito / Desarme Recorrente</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-lg shadow-blue-900/30"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Componente</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
