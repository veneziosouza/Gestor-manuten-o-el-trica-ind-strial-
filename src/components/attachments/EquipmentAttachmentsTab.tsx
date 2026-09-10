import React, { useState, useEffect } from "react";
import { Motor, ElectricalComponent, EquipmentAttachment, AttachmentCategory } from "../../types";
import { AttachmentStorageService } from "../../services/AttachmentStorageService";
import { AttachmentCard } from "./AttachmentCard";
import { AttachmentUploadModal } from "./AttachmentUploadModal";
import { AttachmentPreviewModal } from "./AttachmentPreviewModal";
import {
  Upload,
  Search,
  Filter,
  FileText,
  Sparkles,
  BookOpen,
  Image as ImageIcon,
  CheckCircle2,
} from "lucide-react";

interface EquipmentAttachmentsTabProps {
  motor: Motor;
  components: ElectricalComponent[];
}

export const EquipmentAttachmentsTab: React.FC<EquipmentAttachmentsTabProps> = ({
  motor,
  components,
}) => {
  const [attachments, setAttachments] = useState<EquipmentAttachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<EquipmentAttachment | null>(null);

  const loadAttachments = async () => {
    setLoading(true);
    try {
      const data = await AttachmentStorageService.getAttachmentsByEquipment(motor.id);
      setAttachments(data);
    } catch (e) {
      console.error("Erro ao carregar anexos:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttachments();
  }, [motor.id]);

  const handleUploadSuccess = async (newAttachment: EquipmentAttachment) => {
    await AttachmentStorageService.saveAttachment(newAttachment);
    await loadAttachments();
  };

  const handleDelete = async (attachmentId: string) => {
    if (confirm("Deseja realmente excluir este anexo técnico?")) {
      await AttachmentStorageService.deleteAttachment(attachmentId);
      await loadAttachments();
    }
  };

  const handleToggleAIConsult = async (attachmentId: string, isConsulted: boolean) => {
    await AttachmentStorageService.updateAIConsultFlag(attachmentId, isConsulted);
    await loadAttachments();
  };

  // Filter attachments
  const filteredAttachments = attachments.filter((att) => {
    const matchesSearch =
      att.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      att.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (att.aiSummary && att.aiSummary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (att.tags && att.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesCategory = selectedCategory === "all" || att.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const aiActiveCount = attachments.filter((a) => a.isConsultedByAI !== false).length;

  return (
    <div className="space-y-5">
      {/* Top Banner & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-800/60 border border-slate-700/80">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Acervo Técnico do Equipamento ({attachments.length})
            </h3>
            <p className="text-xs text-slate-400">
              Manuais de Inversores, Fotos de Placas, Datasheets e Esquemas consultados pelo Assistente de Diagnóstico IA.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{aiActiveCount} ativo(s) na IA</span>
          </span>
          <button
            onClick={() => setIsUploadOpen(true)}
            id="btn-open-upload-modal"
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Novo Anexo / Manual</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Pesquisar por título, tag, parâmetro (ex: P0100) ou resumo da IA..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === "all"
                ? "bg-blue-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Todos ({attachments.length})
          </button>
          <button
            onClick={() => setSelectedCategory("vfd_manual")}
            className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === "vfd_manual"
                ? "bg-purple-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Manuais VFD
          </button>
          <button
            onClick={() => setSelectedCategory("nameplate_photo")}
            className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === "nameplate_photo"
                ? "bg-amber-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Fotos de Placa
          </button>
          <button
            onClick={() => setSelectedCategory("datasheet")}
            className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === "datasheet"
                ? "bg-blue-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Datasheets
          </button>
        </div>
      </div>

      {/* Grid of Attachment Cards */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs">Carregando acervo de documentos...</div>
      ) : filteredAttachments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAttachments.map((att) => (
            <AttachmentCard
              key={att.id}
              attachment={att}
              onPreview={(target) => setPreviewAttachment(target)}
              onDelete={handleDelete}
              onToggleAIConsult={handleToggleAIConsult}
            />
          ))}
        </div>
      ) : (
        <div className="p-10 border border-dashed border-slate-700/80 rounded-2xl text-center space-y-3 bg-slate-900/40">
          <FileText className="w-10 h-10 text-slate-600 mx-auto" />
          <h4 className="text-xs font-bold text-slate-300">Nenhum documento encontrado</h4>
          <p className="text-[11px] text-slate-500 max-w-md mx-auto">
            Adicione manuais em PDF, esquemas de ligação ou fotos da placa deste equipamento para alimentar o diagnóstico preditivo com IA.
          </p>
          <button
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Fazer Primeiro Upload</span>
          </button>
        </div>
      )}

      {/* Modals */}
      <AttachmentUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        motor={motor}
        components={components}
        onUploadSuccess={handleUploadSuccess}
      />

      <AttachmentPreviewModal
        attachment={previewAttachment}
        onClose={() => setPreviewAttachment(null)}
      />
    </div>
  );
};
