import React from "react";
import {
  Zap,
  ShieldCheck,
  Cpu,
  FileCode,
  Calculator,
  Layers,
  Wrench,
  Activity,
  Sliders,
  FileText,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { ElectricalNavTab } from "../../types";
import { PWAInstallButton } from "../pwa/PWAInstallButton";

interface ElectricalHeaderProps {
  activeTab: ElectricalNavTab;
  onTabChange: (tab: ElectricalNavTab) => void;
  onResetData: () => void;
}

export const ElectricalHeader: React.FC<ElectricalHeaderProps> = ({
  activeTab,
  onTabChange,
  onResetData,
}) => {
  const navItems: { id: ElectricalNavTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: "motors", label: "Equipamentos & Motores", icon: <Zap className="w-4 h-4" /> },
    { id: "safety_loto", label: "Segurança LOTO / PTE", icon: <ShieldCheck className="w-4 h-4 text-rose-400" />, badge: "NR-10" },
    { id: "diagnostic", label: "Diagnóstico IA", icon: <Cpu className="w-4 h-4 text-purple-400 animate-pulse" />, badge: "IA" },
    { id: "diagrams", label: "Esquemas Elétricos", icon: <FileCode className="w-4 h-4" /> },
    { id: "calculator", label: "Dimensionamento", icon: <Calculator className="w-4 h-4" /> },
    { id: "cables", label: "Cabos & Roteamento", icon: <Layers className="w-4 h-4" /> },
    { id: "maintenance", label: "Ordens de Serviço", icon: <Wrench className="w-4 h-4" /> },
    { id: "predictive", label: "Preditiva & Termografia", icon: <Activity className="w-4 h-4 text-emerald-400" /> },
    { id: "interlocks", label: "Intertravamentos", icon: <Sliders className="w-4 h-4" /> },
    { id: "reports", label: "Prontuário NR-10", icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-md print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & App Branding */}
          <div
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => onTabChange("motors")}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white">
                  Eletro<span className="text-blue-400">Gestão</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Industrial
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-none mt-0.5">
                Engenharia Elétrica & Manutenção NBR 5410 / NR-10
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <PWAInstallButton />
            
            <button
              onClick={() => {
                if (confirm("Deseja restaurar os dados iniciais do parque industrial?")) {
                  onResetData();
                }
              }}
              title="Restaurar Dados de Fábrica"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer text-xs flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Restaurar Dados</span>
            </button>
          </div>
        </div>

        {/* Primary Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none border-t border-slate-800/80">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/80"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[9px] font-black px-1.5 py-0.2 rounded-full ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-800 text-slate-400 border border-slate-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
