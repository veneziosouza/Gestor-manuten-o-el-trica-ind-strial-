import React, { useState, useEffect } from "react";
import { usePWAInstall } from "../../hooks/usePWAInstall";
import QRCode from "qrcode";
import {
  Smartphone,
  Download,
  CheckCircle2,
  X,
  ExternalLink,
  Copy,
  Check,
  QrCode,
  ShieldCheck,
  Terminal,
  Zap,
  Layers,
  FileCode,
  FolderArchive,
  FileText,
  Loader2,
  Sparkles,
  Info,
  Globe,
} from "lucide-react";
import {
  downloadFullPwaZip,
  downloadManifestFile,
  downloadWindowsShortcut,
  downloadHtmlLauncher,
  getPwaManifest,
} from "../../services/pwaPackageGenerator";

interface AndroidInstallerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "files" | "direct" | "apk" | "audit";
}

export const AndroidInstallerModal: React.FC<AndroidInstallerModalProps> = ({
  isOpen,
  onClose,
  initialTab = "files",
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [activeTab, setActiveTab] = useState<"files" | "direct" | "apk" | "audit">(initialTab);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);
  const [copiedManifest, setCopiedManifest] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);
  const [zipSuccess, setZipSuccess] = useState(false);

  const appUrl = typeof window !== "undefined" ? window.location.origin : "https://eletrogestao.app";

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      QRCode.toDataURL(appUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error("Erro ao gerar QR Code:", err));
    }
  }, [isOpen, initialTab, appUrl]);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    setIsInstalling(true);
    try {
      await install();
    } finally {
      setIsInstalling(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(appUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const bubblewrapCommand = `npx @bubblewrap/cli init --manifest=${appUrl}/manifest.webmanifest\nnpx @bubblewrap/cli build`;

  const handleCopyCli = () => {
    navigator.clipboard.writeText(bubblewrapCommand);
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 2500);
  };

  const handleCopyManifest = () => {
    const json = JSON.stringify(getPwaManifest(appUrl), null, 2);
    navigator.clipboard.writeText(json);
    setCopiedManifest(true);
    setTimeout(() => setCopiedManifest(false), 2500);
  };

  const handleGenerateZip = async () => {
    setIsGeneratingZip(true);
    setZipProgress(10);
    setZipSuccess(false);
    try {
      await downloadFullPwaZip(appUrl, (progress) => {
        setZipProgress(progress);
      });
      setZipSuccess(true);
      setTimeout(() => setZipSuccess(false), 5000);
    } catch (error) {
      console.error("Erro ao gerar pacote ZIP:", error);
    } finally {
      setIsGeneratingZip(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs overflow-y-auto print:hidden">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Gerador de Arquivos PWA & Instalador Nativo
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  PWA / WebAPK
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Gere e baixe os arquivos do aplicativo PWA ou instale no celular e desktop
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 px-4 sm:px-6 bg-slate-950/40 text-xs font-semibold overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("files")}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "files"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <FolderArchive className="w-4 h-4" />
            <span>Gerar & Baixar Arquivos PWA</span>
          </button>

          <button
            onClick={() => setActiveTab("direct")}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "direct"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Instalar no Celular</span>
          </button>

          <button
            onClick={() => setActiveTab("apk")}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "apk"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Compilar APK Android</span>
          </button>

          <button
            onClick={() => setActiveTab("audit")}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "audit"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Auditoria PWA</span>
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
          {/* TAB 0: DOWNLOAD & GENERATE PWA FILES */}
          {activeTab === "files" && (
            <div className="space-y-5">
              {/* Main Banner: Generate Complete PWA ZIP */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-500/30 space-y-4 shadow-xl">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shrink-0">
                      <FolderArchive className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        Pacote Completo PWA (.ZIP)
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                          Pronto
                        </span>
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Baixe o arquivo completo contendo Manifesto, Atalhos, Scripts para APK e Manual de Instalação.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800 text-[11px] text-slate-300 space-y-1.5">
                  <span className="font-bold text-slate-200 block">Arquivos gerados dentro do pacote:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-slate-400 font-mono text-[10px]">
                    <div>• manifest.webmanifest (Manifesto Oficial)</div>
                    <div>• twa-bubblewrap.json (Config Android)</div>
                    <div>• Instalar-EletroGestao.html (Lançador)</div>
                    <div>• gerar-apk-android.sh (Script Linux)</div>
                    <div>• EletroGestao-Windows.url (Atalho Windows)</div>
                    <div>• gerar-apk-android.bat (Script Windows)</div>
                    <div>• eletrogestao.desktop (Lançador Linux)</div>
                    <div>• LEIAME-INSTALACAO-PWA-E-APK.txt</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={handleGenerateZip}
                    disabled={isGeneratingZip}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/30 cursor-pointer transition-all active:scale-95 text-xs"
                  >
                    {isGeneratingZip ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Gerando Pacote PWA ({zipProgress}%)...</span>
                      </>
                    ) : zipSuccess ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                        <span>Pacote PWA Baixado com Sucesso!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Gerar & Baixar Pacote PWA (.ZIP)</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => downloadManifestFile(appUrl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold border border-slate-700 cursor-pointer transition-colors text-xs"
                    title="Baixar apenas o arquivo manifest.webmanifest"
                  >
                    <FileCode className="w-3.5 h-3.5 text-amber-400" />
                    <span>Baixar Apenas Manifesto (.webmanifest)</span>
                  </button>
                </div>
              </div>

              {/* Individual File Downloads */}
              <div className="space-y-3">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  Arquivos Individuais do PWA
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Manifesto */}
                  <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center gap-2 font-bold text-white">
                        <FileCode className="w-4 h-4 text-amber-400" />
                        <span>manifest.webmanifest</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Arquivo central do PWA contendo cores de tema, nome curto, escopo e caminhos dos ícones.
                      </p>
                    </div>
                    <button
                      onClick={() => downloadManifestFile(appUrl)}
                      className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar Manifesto</span>
                    </button>
                  </div>

                  {/* HTML Launcher */}
                  <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center gap-2 font-bold text-white">
                        <Globe className="w-4 h-4 text-blue-400" />
                        <span>Instalador Direto (.html)</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Arquivo HTML leve para enviar a clientes ou técnicos para abrir e disparar a instalação em 1 clique.
                      </p>
                    </div>
                    <button
                      onClick={() => downloadHtmlLauncher(appUrl)}
                      className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar .html</span>
                    </button>
                  </div>

                  {/* Windows .url shortcut */}
                  <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center gap-2 font-bold text-white">
                        <Layers className="w-4 h-4 text-emerald-400" />
                        <span>Atalho Windows (.url)</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Atalho da área de trabalho do Windows que abre diretamente a janela da aplicação.
                      </p>
                    </div>
                    <button
                      onClick={() => downloadWindowsShortcut(appUrl)}
                      className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar Atalho .url</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* View Manifest JSON Code */}
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-amber-400" />
                    Código do Manifesto PWA (manifest.webmanifest)
                  </span>
                  <button
                    onClick={handleCopyManifest}
                    className="p-1 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold flex items-center gap-1 border border-slate-700 cursor-pointer"
                  >
                    {copiedManifest ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedManifest ? "Copiado!" : "Copiar JSON"}</span>
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-slate-950 font-mono text-[10px] text-amber-300 border border-slate-800 overflow-x-auto max-h-40">
                  {JSON.stringify(getPwaManifest(appUrl), null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 1: DIRECT INSTALLATION */}
          {activeTab === "direct" && (
            <div className="space-y-5">
              {/* If already running in standalone mode */}
              {isInstalled ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-300">Aplicativo Já Instalado!</h4>
                    <p className="text-slate-300 mt-1">
                      O EletroGestão já está rodando em modo nativo independente (Standalone / WebAPK) neste dispositivo com suporte a cache offline completo.
                    </p>
                  </div>
                </div>
              ) : isInstallable ? (
                /* Native browser prompt is ready (Android Chrome) */
                <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 space-y-4 text-center">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                    <Smartphone className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">Pronto para Instalar no Celular</h4>
                    <p className="text-slate-300 text-xs mt-1 max-w-md mx-auto">
                      O sistema compilará o <strong>WebAPK Nativo</strong> do EletroGestão com ícone oficial na gaveta de aplicativos e suporte offline total no chão de fábrica.
                    </p>
                  </div>
                  <button
                    onClick={handleInstallClick}
                    disabled={isInstalling}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/25 cursor-pointer transition-all active:scale-95 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isInstalling ? "Instalando..." : "Instalar EletroGestão Agora"}</span>
                  </button>
                </div>
              ) : null}

              {/* QR Code and Step by Step */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center p-4 rounded-2xl bg-slate-950/40 border border-slate-800">
                {/* QR Code Column */}
                <div className="flex flex-col items-center text-center space-y-2.5 p-3">
                  <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-emerald-400" />
                    Escanear no Smartphone
                  </span>
                  {qrDataUrl ? (
                    <div className="p-2 bg-white rounded-xl shadow-md">
                      <img src={qrDataUrl} alt="QR Code EletroGestão PWA" className="w-40 h-40" />
                    </div>
                  ) : (
                    <div className="w-40 h-40 bg-slate-800 animate-pulse rounded-xl" />
                  )}
                  <p className="text-[10px] text-slate-400 max-w-[200px]">
                    Aponte a câmera do seu celular Android ou iOS para abrir e instalar instantaneamente
                  </p>
                </div>

                {/* Step by Step Column */}
                <div className="space-y-3">
                  <h4 className="font-bold text-white text-sm">Passo a passo no Android:</h4>
                  <ol className="space-y-2.5 text-slate-300">
                    <li className="flex items-start gap-2.5">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[11px] shrink-0 mt-0.5">
                        1
                      </span>
                      <span>Abra o link no navegador <strong>Google Chrome</strong> ou <strong>Edge</strong>.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[11px] shrink-0 mt-0.5">
                        2
                      </span>
                      <span>Toque no botão <strong>"Instalar Aplicativo"</strong> ou no menu dos 3 pontinhos (⋮).</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[11px] shrink-0 mt-0.5">
                        3
                      </span>
                      <span>Selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[11px] shrink-0 mt-0.5">
                        4
                      </span>
                      <span>O Android gerará o <strong>WebAPK nativo</strong> com ícone com máscara adaptativa.</span>
                    </li>
                  </ol>

                  <div className="pt-2">
                    <button
                      onClick={handleCopyLink}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? "Link Copiado!" : "Copiar URL do Aplicativo"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* What is a WebAPK explanation */}
              <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <Info className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>O que é um WebAPK Nativo no Android?</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Diferente de um simples atalho de navegador, ao instalar uma PWA compatível no Android, o sistema operacional gera automaticamente um <strong>pacote APK nativo real</strong>. Ele passa a aparecer nas <em>Configurações do Android &gt; Aplicativos</em>, pode receber permissões de hardware, roda sem barras de navegador e possui transição fluida de tela.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: GENERATE APK / TWA PACKAGE */}
          {activeTab === "apk" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-white font-bold">
                  <Terminal className="w-4 h-4 text-amber-400" />
                  <h4>Método 1: Gerar APK Nativo com o Google Bubblewrap CLI</h4>
                </div>
                <p className="text-slate-300 leading-relaxed text-xs">
                  O <strong>Bubblewrap</strong> é a ferramenta de linha de comando oficial do Google para empacotar PWAs como <strong>Trusted Web Activity (TWA)</strong> nativos para Android. Ele gera arquivos <code>.apk</code> para sideloading ou <code>.aab</code> para publicação na Google Play Store.
                </p>

                <div className="relative">
                  <pre className="p-3 rounded-xl bg-slate-950 font-mono text-[11px] text-emerald-400 border border-slate-800 overflow-x-auto whitespace-pre">
                    {bubblewrapCommand}
                  </pre>
                  <button
                    onClick={handleCopyCli}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold flex items-center gap-1 border border-slate-700 cursor-pointer"
                  >
                    {copiedCli ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCli ? "Copiado!" : "Copiar"}</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-white font-bold">
                  <Layers className="w-4 h-4 text-blue-400" />
                  <h4>Método 2: Gerador Online de APK (PWABuilder)</h4>
                </div>
                <p className="text-slate-300 leading-relaxed text-xs">
                  O <strong>PWABuilder</strong> (mantido pela Microsoft e pelo Google) analisa este aplicativo e permite baixar o pacote Android APK assinado em 1 clique:
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href={`https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(appUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs shadow-md transition-colors cursor-pointer"
                  >
                    <span>Abrir no PWABuilder & Gerar APK</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 space-y-2">
                <h4 className="font-bold text-white text-xs">Arquivo de Manifesto Gerado</h4>
                <p className="text-slate-300 text-[11px]">
                  O manifesto completo deste PWA está configurado e acessível na raiz em:
                </p>
                <code className="block p-2 rounded bg-slate-950 font-mono text-[11px] text-amber-300 border border-slate-800">
                  {appUrl}/manifest.webmanifest
                </code>
              </div>
            </div>
          )}

          {/* TAB 3: PWA AUDIT & COMPLIANCE */}
          {activeTab === "audit" && (
            <div className="space-y-4">
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-3 bg-slate-950/60 border-b border-slate-800 font-bold text-white flex items-center justify-between">
                  <span>Auditoria de Padrões PWA & Android Lighthouse</span>
                  <span className="text-[10px] text-emerald-400 font-mono">100% Conforme</span>
                </div>

                <div className="divide-y divide-slate-800 text-xs">
                  <div className="p-3 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Web App Manifest Completo</strong>
                      <p className="text-slate-400 text-[11px]">
                        Contém <code>id</code>, <code>name</code>, <code>short_name</code> ("EletroGestão" ≤ 12 caracteres), <code>display: "standalone"</code>, <code>theme_color: "#0f172a"</code> e <code>background_color</code>.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Ícones Android Adaptativos (Maskable)</strong>
                      <p className="text-slate-400 text-[11px]">
                        Ícones em resolução 192x192, 512x512 e versão maskable com margem de segurança de 15% para que o Android possa recortar como círculo, quadrado arredondado ou gota sem perda.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Service Worker & Cache Offline (Workbox)</strong>
                      <p className="text-slate-400 text-[11px]">
                        Service worker registrado automaticamente com precache de assets estáticos e fontes do Google, permitindo abrir e operar no chão de fábrica mesmo sem sinal Wi-Fi ou 4G.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Compatibilidade iOS Safari (Apple Touch)</strong>
                      <p className="text-slate-400 text-[11px]">
                        Meta tags <code>apple-mobile-web-app-capable</code> e ícone PNG <code>apple-touch-icon.png</code> adicionados no <code>&lt;head&gt;</code>.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Gatilho Nativo 'beforeinstallprompt'</strong>
                      <p className="text-slate-400 text-[11px]">
                        Capturado pelo hook <code>usePWAInstall</code> para disparar a instalação nativa do Android a partir de botões da interface.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            EletroGestão • Tecnologia PWA (Progressive Web App)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
