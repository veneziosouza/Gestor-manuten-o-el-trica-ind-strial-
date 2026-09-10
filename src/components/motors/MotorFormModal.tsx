import React, { useState } from "react";
import { Motor, EquipmentCategory, StarterType, CriticalityLevel, MotorStatus } from "../../types";
import { X, Save, Zap } from "lucide-react";

interface MotorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (motor: Motor) => void;
  initialMotor?: Motor | null;
}

export const MotorFormModal: React.FC<MotorFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialMotor,
}) => {
  const [tag, setTag] = useState(initialMotor?.tag || "");
  const [name, setName] = useState(initialMotor?.name || "");
  const [area, setArea] = useState(initialMotor?.area || "Utilidades");
  const [panelTag, setPanelTag] = useState(initialMotor?.panelTag || "CCM-01");
  const [category, setCategory] = useState<EquipmentCategory>(initialMotor?.category || "motor");
  const [powerCV, setPowerCV] = useState(initialMotor?.powerCV || 15);
  const [powerKW, setPowerKW] = useState(initialMotor?.powerKW || 11);
  const [nominalVoltage, setNominalVoltage] = useState(initialMotor?.nominalVoltage || 380);
  const [nominalCurrent, setNominalCurrent] = useState(initialMotor?.nominalCurrent || 22.5);
  const [powerFactor, setPowerFactor] = useState(initialMotor?.powerFactor || 0.85);
  const [efficiency, setEfficiency] = useState(initialMotor?.efficiency || 92.5);
  const [rpm, setRpm] = useState(initialMotor?.rpm || 1760);
  const [poles, setPoles] = useState(initialMotor?.poles || 4);
  const [starterType, setStarterType] = useState<StarterType>(initialMotor?.starterType || "direct");
  const [criticality, setCriticality] = useState<CriticalityLevel>(initialMotor?.criticality || "medium");
  const [status, setStatus] = useState<MotorStatus>(initialMotor?.status || "operational");
  const [driveBearing, setDriveBearing] = useState(initialMotor?.driveBearing || "6208-2Z C3");
  const [oppositeDriveBearing, setOppositeDriveBearing] = useState(initialMotor?.oppositeDriveBearing || "6207-2Z C3");
  const [notes, setNotes] = useState(initialMotor?.notes || "");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const motorData: Motor = {
      id: initialMotor?.id || `mtr-${Date.now()}`,
      tag,
      name,
      area,
      panelTag,
      category,
      powerCV: Number(powerCV),
      powerKW: Number(powerKW),
      nominalVoltage: Number(nominalVoltage),
      nominalCurrent: Number(nominalCurrent),
      powerFactor: Number(powerFactor),
      efficiency: Number(efficiency),
      rpm: Number(rpm),
      poles: Number(poles),
      frequency: 60,
      serviceFactor: 1.15,
      ipCode: "IP55",
      insulationClass: "F",
      starterType,
      criticality,
      status,
      healthIndex: initialMotor?.healthIndex || 95,
      driveBearing,
      oppositeDriveBearing,
      measurements: initialMotor?.measurements || {
        currentR: Number(nominalCurrent),
        currentS: Number(nominalCurrent),
        currentT: Number(nominalCurrent),
        voltageRS: Number(nominalVoltage),
        voltageST: Number(nominalVoltage),
        voltageTR: Number(nominalVoltage),
        temperatureCelsius: 60,
        vibrationRMS: 1.5,
        insulationResistanceMOhm: 800,
      },
      notes,
    };

    onSave(motorData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-400" />
            {initialMotor ? "Editar Equipamento / Motor" : "Cadastrar Novo Equipamento"}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">TAG do Equipamento *</label>
              <input
                type="text"
                required
                placeholder="ex: MTR-105"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Nome / Descrição *</label>
              <input
                type="text"
                required
                placeholder="ex: Bomba de Água Gelada"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Área / Setor</label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Painel / CCM</label>
              <input
                type="text"
                value={panelTag}
                onChange={(e) => setPanelTag(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EquipmentCategory)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="motor">Motor Elétrico</option>
                <option value="pump">Bomba Centrífuga</option>
                <option value="fan">Ventilador / Exaustor</option>
                <option value="compressor">Compressor</option>
                <option value="transformer">Transformador</option>
                <option value="generator">Gerador</option>
                <option value="panel">Painel / CCM</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Potência (CV)</label>
              <input
                type="number"
                step="0.5"
                value={powerCV}
                onChange={(e) => {
                  setPowerCV(Number(e.target.value));
                  setPowerKW(Number((Number(e.target.value) * 0.7355).toFixed(1)));
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Potência (kW)</label>
              <input
                type="number"
                step="0.1"
                value={powerKW}
                onChange={(e) => setPowerKW(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Tensão (V)</label>
              <select
                value={nominalVoltage}
                onChange={(e) => setNominalVoltage(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
              >
                <option value={220}>220 V</option>
                <option value={380}>380 V</option>
                <option value={440}>440 V</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Corrente In (A)</label>
              <input
                type="number"
                step="0.1"
                value={nominalCurrent}
                onChange={(e) => setNominalCurrent(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-blue-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Tipo de Partida</label>
              <select
                value={starterType}
                onChange={(e) => setStarterType(e.target.value as StarterType)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="direct">Direta (DOL)</option>
                <option value="star_delta">Estrela-Triângulo</option>
                <option value="soft_starter">Soft-Starter</option>
                <option value="vfd">Inversor de Frequência (VFD)</option>
                <option value="compensator">Chave Compensadora</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Criticidade</label>
              <select
                value={criticality}
                onChange={(e) => setCriticality(e.target.value as CriticalityLevel)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="high">Alta (Linha Crítica)</option>
                <option value="medium">Média</option>
                <option value="low">Baixa</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Status Operacional</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MotorStatus)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="operational">Operacional</option>
                <option value="alert">Alerta</option>
                <option value="maintenance">Em Manutenção</option>
                <option value="stopped">Parado / Standby</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Rolamento Dianteiro</label>
              <input
                type="text"
                value={driveBearing}
                onChange={(e) => setDriveBearing(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Rolamento Traseiro</label>
              <input
                type="text"
                value={oppositeDriveBearing}
                onChange={(e) => setOppositeDriveBearing(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Notas Técnicas</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white"
            />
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
              <span>Salvar Equipamento</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
