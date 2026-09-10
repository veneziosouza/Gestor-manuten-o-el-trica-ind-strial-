import React from "react";
import { EquipmentAttachment } from "../../types";
import { X, Download, FileText, Sparkles, ExternalLink } from "lucide-react";

interface AttachmentPreviewModalProps {
  attachment: EquipmentAttachment | null;
  onClose: () => void;
}

export const AttachmentPreviewModal: React.FC<AttachmentPreviewModalProps> = ({
  attachment,
  onClose,
}) => {
  if (!attachment) return null;

  const isImage = attachment.mimeType.startsWith("image/");
  const isPDF = attachment.mimeType === "application/pdf";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              {isImage ? <span className="text-base">🖼️</span> : <FileText className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{attachment.title}</h3>
              <p className="text-[11px] text-slate-400">
                {attachment.equipmentTag} • {attachment.fileName} • {Math.round(attachment.fileSizeBytes / 1024)} KB
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {attachment.dataUrl && (
              <a
                href={attachment.dataUrl}
                download={attachment.fileName}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-200"
              >
                <Download className="w-4 h-4" />
                <span>Baixar</span>
              </a>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Main Visual */}
          <div className="flex items-center justify-center bg-slate-950/80 rounded-xl p-4 border border-slate-800 min-h-[300px]">
            {isImage && attachment.dataUrl ? (
              <img
                src={attachment.dataUrl}
                alt={attachment.title}
                referrerPolicy="no-referrer"
                className="max-h-[60vh] max-w-full object-contain rounded-lg shadow-md"
              />
            ) : isPDF && attachment.dataUrl ? (
              <iframe
                src={attachment.dataUrl}
                title={attachment.title}
                className="w-full h-[60vh] rounded-lg border-0"
              />
            ) : (
              <div className="text-center p-8 space-y-3">
                <FileText className="w-16 h-16 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">
                  Documento Técnico Indexado ({attachment.mimeType})
                </p>
                {attachment.dataUrl && (
                  <a
                    href={attachment.dataUrl}
                    download={attachment.fileName}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl"
                  >
                    <Download className="w-4 h-4" /> Baixar Arquivo Completo
                  </a>
                )}
              </div>
            )}
          </div>

          {/* AI Summary and Metadata */}
          {attachment.aiSummary && (
            <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-800/40 space-y-1.5">
              <span className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-400" />
                Resumo e Parâmetros Identificados por Inteligência Artificial:
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">{attachment.aiSummary}</p>
            </div>
          )}

          {attachment.description && (
            <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 text-xs">
              <span className="font-semibold text-slate-400 block mb-1">Notas do Técnico:</span>
              <p className="text-slate-200">{attachment.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
