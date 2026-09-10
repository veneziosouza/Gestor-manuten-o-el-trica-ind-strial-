import React, { useState } from "react";
import { EquipmentAttachment, AttachmentCategory } from "../../types";
import {
  FileText,
  Image as ImageIcon,
  Sparkles,
  Eye,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Tag,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface AttachmentCardProps {
  attachment: EquipmentAttachment;
  onPreview: (attachment: EquipmentAttachment) => void;
  onDelete: (attachmentId: string) => void;
  onToggleAIConsult: (attachmentId: string, isConsulted: boolean) => void;
  key?: React.Key;
}

export const AttachmentCard: React.FC<AttachmentCardProps> = ({
  attachment,
  onPreview,
  onDelete,
  onToggleAIConsult,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getCategoryBadge = (category: AttachmentCategory) => {
    switch (category) {
      case "vfd_manual":
        return { label: "Manual VFD / Inversor", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" };
      case "nameplate_photo":
        return { label: "Foto de Placa", color: "bg-amber-500/10 text-amber-400 border-amber-500/20" };
      case "datasheet":
        return { label: "Datasheet Fabricante", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" };
      case "wiring_diagram":
        return { label: "Esquema de Bornes", color: "bg-teal-500/10 text-teal-400 border-teal-500/20" };
      case "maintenance_report":
        return { label: "Laudo / Relatório", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
      case "field_photo":
        return { label: "Foto de Campo", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" };
      default:
        return { label: "Documento Geral", color: "bg-slate-500/10 text-slate-400 border-slate-500/20" };
    }
  };

  const badge = getCategoryBadge(attachment.category);
  const isImage = attachment.mimeType.startsWith("image/");
  const isPDF = attachment.mimeType === "application/pdf";
  const fileSizeKB = Math.round(attachment.fileSizeBytes / 1024);

  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-800/80 p-4 transition-all hover:border-slate-600 hover:shadow-lg flex flex-col justify-between">
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className={`p-2.5 rounded-lg ${isImage ? "bg-amber-500/10 text-amber-400" : "bg-blue-500/10 text-blue-400"}`}>
              {isImage ? <ImageIcon className="w-4 h-4" /> : isPDF ? <FileText className="w-4 h-4" /> : <FileCode className="w-4 h-4" />}
            </div>
            <div>
              <h4 className="text-xs font-bold text-white line-clamp-1" title={attachment.title}>
                {attachment.title}
              </h4>
              <p className="text-[11px] text-slate-400 line-clamp-1 font-mono">{attachment.fileName}</p>
            </div>
          </div>

          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${badge.color}`}>
            {badge.label}
          </span>
        </div>

        {/* Thumbnail Preview if Image */}
        {isImage && attachment.dataUrl && (
          <div
            onClick={() => onPreview(attachment)}
            className="w-full h-28 mb-3 rounded-lg overflow-hidden bg-slate-950/60 border border-slate-700/50 cursor-pointer relative group"
          >
            <img
              src={attachment.dataUrl}
              alt={attachment.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs text-white font-medium">
              <Eye className="w-3.5 h-3.5" /> Clique para ampliar
            </div>
          </div>
        )}

        {/* AI Extracted Summary or Notes */}
        {attachment.aiSummary && (
          <div className="mb-3 p-2.5 rounded-lg bg-blue-950/30 border border-blue-800/40 text-[11px] text-slate-300">
            <div className="flex items-center gap-1 text-blue-400 font-bold mb-1">
              <Sparkles className="w-3 h-3" />
              <span>Resumo Técnico Extraído por IA:</span>
            </div>
            <p className="line-clamp-2 leading-relaxed text-slate-300">{attachment.aiSummary}</p>
          </div>
        )}

        {/* Tags / Parameters */}
        {attachment.tags && attachment.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {attachment.tags.slice(0, 4).map((t, idx) => (
              <span
                key={idx}
                className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700"
              >
                #{t}
              </span>
            ))}
            {attachment.tags.length > 4 && (
              <span className="text-[9px] text-slate-500">+{attachment.tags.length - 4} mais</span>
            )}
          </div>
        )}
      </div>

      {/* Card Footer & Actions */}
      <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span>{fileSizeKB > 0 ? `${fileSizeKB} KB` : "< 1 KB"}</span>
          <span>•</span>
          <span>{attachment.uploadDate}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* AI Toggle Button */}
          <button
            type="button"
            onClick={() => onToggleAIConsult(attachment.id, !attachment.isConsultedByAI)}
            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
              attachment.isConsultedByAI !== false
                ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                : "bg-slate-700/40 text-slate-500 hover:text-slate-300"
            }`}
            title={
              attachment.isConsultedByAI !== false
                ? "Indexado para o Diagnóstico por IA (clique para desativar)"
                : "Ignorado pela IA (clique para ativar)"
            }
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[10px]">
              {attachment.isConsultedByAI !== false ? "IA Ativa" : "Sem IA"}
            </span>
          </button>

          {/* Preview Button */}
          <button
            type="button"
            onClick={() => onPreview(attachment)}
            className="p-1.5 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Visualizar documento"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          {/* Delete Button */}
          <button
            type="button"
            onClick={() => onDelete(attachment.id)}
            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
            title="Excluir anexo"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
