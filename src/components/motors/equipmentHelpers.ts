import { EquipmentCategory } from "../../types";

export interface CategoryInfo {
  label: string;
  iconName: string;
  colorClass: string;
}

export const EQUIPMENT_CATEGORIES: Record<EquipmentCategory, CategoryInfo> = {
  motor: {
    label: "Motor Elétrico",
    iconName: "Zap",
    colorClass: "text-amber-500 bg-amber-500/10 border-amber-500/20",
  },
  pump: {
    label: "Bomba Centrífuga/Injetora",
    iconName: "Activity",
    colorClass: "text-blue-500 bg-blue-500/10 border-blue-500/20",
  },
  fan: {
    label: "Ventilador / Exaustor",
    iconName: "Wind",
    colorClass: "text-teal-500 bg-teal-500/10 border-teal-500/20",
  },
  compressor: {
    label: "Compressor Industrial",
    iconName: "Cpu",
    colorClass: "text-purple-500 bg-purple-500/10 border-purple-500/20",
  },
  transformer: {
    label: "Transformador",
    iconName: "Shield",
    colorClass: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
  },
  generator: {
    label: "Gerador / Alternador",
    iconName: "Radio",
    colorClass: "text-rose-500 bg-rose-500/10 border-rose-500/20",
  },
  panel: {
    label: "Painel / CCM",
    iconName: "Server",
    colorClass: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
  },
};

export function getCategoryInfo(cat?: EquipmentCategory): CategoryInfo {
  if (cat && EQUIPMENT_CATEGORIES[cat]) {
    return EQUIPMENT_CATEGORIES[cat];
  }
  return EQUIPMENT_CATEGORIES.motor;
}
