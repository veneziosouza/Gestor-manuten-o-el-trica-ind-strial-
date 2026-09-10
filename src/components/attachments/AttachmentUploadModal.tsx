import React, { useState, useRef } from "react";
import { Motor, ElectricalComponent, EquipmentAttachment, AttachmentCategory } from "../../types";
import {
  Upload,
  X,
  FileText,
  Image as ImageIcon,
  Sparkles,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

interface AttachmentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  motor: Motor;
  components: ElectricalComponent[];
  onUploadSuccess: (attachment: EquipmentAttachment) => void;
}

export const AttachmentUploadModal: React.FC<AttachmentUploadModalProps> = ({
  isOpen,
  onClose,
  motor,
  components,
  onUploadSuccess,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<AttachmentCategory>("datasheet");
  const [componentId, setComponentId] = useState<string>("");
  const [description, setDescription] = useState("");
  const [enableAIExtraction, setEnableAIExtraction] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (selectedFile: File) => {
    setError(null);
    setFile(selectedFile);
    if (!title) {
      const cleanName = selectedFile.name.replace(/\.[^/.]+$/, "");
      setTitle(cleanName);
    }

    if (selectedFile.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => setPreviewUrl(e.target?.result as string);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Selecione um arquivo para upload.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Convert file to Base64
      const reader = new FileReader();
      const fileDataUrl = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      let aiSummary: string | undefined = undefined;
      let extractedTags: string[] = [];

      // If AI extraction is enabled, call backend
      if (enableAIExtraction) {
        try {
          const res = await fetch("/api/attachments/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileName: file.name,
              mimeType: file.type,
              category,
              equipmentTag: motor.tag,
              equipmentName: motor.name,
              base64Data: file.type.startsWith("image/") ? fileDataUrl.split(",")[1] : undefined,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            aiSummary = data.summary;
            extractedTags = data.tags || [];
          }
        } catch (aiErr) {
          console.warn("AI extraction warning:", aiErr);
        }
      }

      const selectedComp = components.find((c) => c.id === componentId);

      const newAttachment: EquipmentAttachment = {
        id: `att-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        equipmentId: motor.id,
        equipmentTag: motor.tag,
        componentId: componentId || undefined,
        componentTag: selectedComp?.tag,
        title: title || file.name,
        fileName: file.name,
        category,
        mimeType: file.type || "application/octet-stream",
        fileSizeBytes: file.size,
        uploadDate: new Date().toISOString().split("T")[0],
        description: description || undefined,
        dataUrl: fileDataUrl,
        aiSummary,
        tags: extractedTags.length > 0 ? extractedTags : [category, motor.tag],
        isConsultedByAI: true,
      };

      onUploadSuccess(newAttachment);
      onClose();
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err?.message || "Erro ao processar o arquivo.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col text-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="text-sm font-bold text-white">Anexar Documento Técnico</h3>
              <p className="text-[11px] text-slate-400">Para {motor.tag} ({motor.name})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs overflow-y-auto max-h-[80vh]">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700 hover:border-blue-500/50 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-800/40 hover:bg-slate-800/80"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
            />

            {file ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
                <span className="font-bold text-white">{file.name}</span>
                <span className="text-slate-400 text-[10px]">
                  {(file.size / 1024).toFixed(1)} KB • Clique para trocar de arquivo
                </span>
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 object-cover rounded-lg border border-slate-700 mt-2"
                  />
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-full">
                  <Upload className="w-6 h-6" />
                </div>
                <span className="font-semibold text-slate-200">
                  Arraste o arquivo ou clique para selecionar
                </span>
                <span className="text-[10px] text-slate-500">
                  Suporta PDF, Imagens de Placas (PNG, JPG, WEBP) e Documentos de Texto (máx. 25MB)
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-300 mb-1">
              Título do Documento *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ex: Manual Inversor CFW11 / Foto Placa Motor"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Categoria do Anexo
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AttachmentCategory)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:ring-1 focus:ring-blue-500"
              >
                <option value="vfd_manual">Manual de Inversor/VFD</option>
                <option value="nameplate_photo">Foto de Placa de Identificação</option>
                <option value="datasheet">Datasheet do Fabricante</option>
                <option value="wiring_diagram">Esquema Elétrico / Bornes</option>
                <option value="maintenance_report">Laudo / Histórico Técnico</option>
                <option value="field_photo">Foto de Campo</option>
                <option value="other">Outro Documento</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Componente Específico (Opcional)
              </label>
              <select
                value={componentId}
                onChange={(e) => setComponentId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Geral do Equipamento</option>
                {components.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.tag} - {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-300 mb-1">
              Observações / Instruções
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Anotações técnicas, páginas relevantes do manual ou bornes a observar..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-blue-950/30 border border-blue-800/40 cursor-pointer">
            <input
              type="checkbox"
              checked={enableAIExtraction}
              onChange={(e) => setEnableAIExtraction(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <div className="text-xs">
              <span className="font-bold text-blue-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Extração Inteligente com IA
              </span>
              <p className="text-[10px] text-slate-400">
                Indexa parâmetros de inversor, códigos de falha e dados da placa para o Assistente de Diagnóstico.
              </p>
            </div>
          </label>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!file || isProcessing}
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-xl shadow-lg shadow-blue-900/30 transition-all cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processando com IA...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Salvar Anexo</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
