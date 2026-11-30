import React, { useState } from "react";
import { usePWAInstall } from "../../hooks/usePWAInstall";
import { AndroidInstallerModal } from "./AndroidInstallerModal";
import { Smartphone, Download, CheckCircle2, Apple, FolderArchive } from "lucide-react";

interface PWAInstallButtonProps {
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ className = "" }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [modalTab, setModalTab] = useState<"files" | "direct" | "apk" | "audit">("files");
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const openModalWithTab = (tab: "files" | "direct" | "apk" | "audit") => {
    setModalTab(tab);
    setShowModal(true);
  };

  return (
    <>
      <div className="flex items-center gap-1.5">
        {isInstalled ? (
          /* When already running in standalone / WebAPK mode */
          <div className="flex items-center gap-1">
            <button
              onClick={() => openModalWithTab("files")}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 transition-colors cursor-pointer ${className}`}
              title="Gerar e Baixar Arquivos PWA (.ZIP) ou APK"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="hidden sm:inline">Modo Nativo (WebAPK)</span>
              <span className="sm:hidden">Ativo</span>
            </button>

            <button
              onClick={() => openModalWithTab("files")}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:text-white transition-colors cursor-pointer"
              title="Baixar Arquivo PWA (.zip / manifesto)"
            >
              <FolderArchive className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        ) : (
          /* Normal mode (Browser tab) */
          <>
            <button
              onClick={async () => {
                if (isInstallable) {
                  const success = await install();
                  if (!success) {
                    openModalWithTab("direct");
                  }
                } else if (isIOS) {
                  setShowIOSGuide(true);
                } else {
                  openModalWithTab("direct");
                }
              }}
              className={`flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-emerald-950/40 transition-all active:scale-95 cursor-pointer border border-emerald-400/30 ${className}`}
              title="Instalar no Android (Nativo WebAPK) ou computador"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Instalar App (PWA)</span>
              <span className="sm:hidden">Instalar</span>
            </button>

            {/* Direct button to Generate / Download PWA Files */}
            <button
              onClick={() => openModalWithTab("files")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:text-white transition-colors cursor-pointer text-xs font-semibold"
              title="Gerar e Baixar Arquivos PWA (.ZIP / .webmanifest)"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Arquivo PWA</span>
            </button>
          </>
        )}
      </div>

      {/* Android & APK & Files Modal Hub */}
      <AndroidInstallerModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        initialTab={modalTab}
      />

      {/* iOS Safari Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-slate-100">
            <div className="flex items-center gap-2.5 text-white font-bold text-base mb-3">
              <Apple className="w-5 h-5 text-slate-200" />
              <h3>Instalar no iPhone / iPad</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed space-y-2">
              <span>Para instalar no iOS:</span>
              <br />
              1. Toque no botão de <strong>Compartilhar</strong> (ícone de quadrado com seta para cima) na barra do Safari.
              <br />
              2. Role a lista para baixo e toque em <strong>"Adicionar à Tela de Início"</strong>.
              <br />
              3. O EletroGestão será adicionado com ícone e operará em tela cheia independente.
            </p>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-xl bg-slate-800 hover:bg-slate-700 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
