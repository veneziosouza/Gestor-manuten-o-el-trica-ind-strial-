import JSZip from "jszip";

export interface PwaManifestData {
  id: string;
  name: string;
  short_name: string;
  description: string;
  theme_color: string;
  background_color: string;
  display: string;
  orientation: string;
  start_url: string;
  scope: string;
  categories: string[];
  icons: Array<{
    src: string;
    sizes: string;
    type: string;
    purpose?: string;
  }>;
}

export const getPwaManifest = (appUrl: string): PwaManifestData => ({
  id: "/",
  name: "EletroGestão - Manutenção e Engenharia Elétrica",
  short_name: "EletroGestão",
  description:
    "Sistema completo para gestão de motores industriais, manutenção e segurança NR-10.",
  theme_color: "#0f172a",
  background_color: "#020617",
  display: "standalone",
  orientation: "portrait-primary",
  start_url: appUrl || "/",
  scope: "/",
  categories: ["business", "productivity", "utilities"],
  icons: [
    {
      src: "/pwa-192x192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/pwa-512x512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/pwa-maskable-512x512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
});

/**
 * Trigger browser file download from Blob
 */
export const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
};

/**
 * Downloads manifest.webmanifest directly
 */
export const downloadManifestFile = (appUrl: string) => {
  const manifest = getPwaManifest(appUrl);
  const jsonString = JSON.stringify(manifest, null, 2);
  const blob = new Blob([jsonString], { type: "application/manifest+json" });
  triggerDownload(blob, "manifest.webmanifest");
};

/**
 * Downloads Windows .url shortcut to launch the PWA in app mode
 */
export const downloadWindowsShortcut = (appUrl: string) => {
  const content = `[InternetShortcut]\nURL=${appUrl}\nIconIndex=0\nHotKey=0\nIDList=\n[{000214A0-0000-0000-C000-000000000046}]\nProp3=19,11\n`;
  const blob = new Blob([content], { type: "application/internet-shortcut" });
  triggerDownload(blob, "EletroGestao-Atalho-WebAPK.url");
};

/**
 * Downloads HTML launcher that prompts installation
 */
export const downloadHtmlLauncher = (appUrl: string) => {
  const htmlContent = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Instalar EletroGestão - PWA</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #020617;
      color: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
      box-sizing: border-box;
    }
    .card {
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 16px;
      max-width: 480px;
      width: 100%;
      padding: 32px;
      text-align: center;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }
    h1 { font-size: 20px; margin: 0 0 12px 0; color: #10b981; }
    p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
    .btn {
      display: inline-block;
      background: #10b981;
      color: white;
      text-decoration: none;
      padding: 14px 28px;
      font-weight: bold;
      border-radius: 10px;
      font-size: 15px;
      transition: background 0.2s;
    }
    .btn:hover { background: #059669; }
    .badge {
      display: inline-block;
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Progressive Web App (PWA)</div>
    <h1>EletroGestão - Instalador Direto</h1>
    <p>Clique no botão abaixo para abrir o aplicativo. No navegador, clique em "Instalar" ou nos 3 pontinhos para fixar como aplicativo nativo no celular ou computador.</p>
    <a href="${appUrl}" class="btn" target="_blank" rel="noopener">Abrir e Instalar EletroGestão</a>
  </div>
</body>
</html>`;
  const blob = new Blob([htmlContent], { type: "text/html" });
  triggerDownload(blob, "Instalar-EletroGestao.html");
};

/**
 * Downloads complete PWA ZIP package
 */
export const downloadFullPwaZip = async (appUrl: string, onProgress?: (percent: number) => void) => {
  const zip = new JSZip();
  const manifest = getPwaManifest(appUrl);

  // 1. manifest.webmanifest
  zip.file("manifest.webmanifest", JSON.stringify(manifest, null, 2));

  // 2. manifest.json (para compatibilidade estrita)
  zip.file("manifest.json", JSON.stringify(manifest, null, 2));

  // 3. HTML Launcher
  const launcherHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Instalador EletroGestão</title>
  <meta http-equiv="refresh" content="0; url=${appUrl}">
  <script>window.location.href = "${appUrl}";</script>
</head>
<body>
  <p>Redirecionando para o EletroGestão... <a href="${appUrl}">Clique aqui se não abrir</a></p>
</body>
</html>`;
  zip.file("Instalar-EletroGestao.html", launcherHtml);

  // 4. Windows Shortcut
  const winShortcut = `[InternetShortcut]\nURL=${appUrl}\nIconIndex=0\nHotKey=0\n`;
  zip.file("EletroGestao-Windows.url", winShortcut);

  // 5. Linux Desktop Launcher
  const linuxDesktop = `[Desktop Entry]
Version=1.0
Name=EletroGestão
Comment=Sistema de Manutenção e Engenharia Elétrica Industrial
Exec=xdg-open "${appUrl}"
Terminal=false
Type=Application
Categories=Utility;Engineering;
`;
  zip.file("eletrogestao.desktop", linuxDesktop);

  // 6. TWA Bubblewrap Config (Google Android Official)
  const twaConfig = {
    packageId: "app.eletrogestao.twa",
    host: new URL(appUrl).host,
    name: "EletroGestão",
    shortName: "EletroGestão",
    themeColor: "#0f172a",
    navigationColor: "#020617",
    backgroundColor: "#020617",
    enableNotifications: true,
    startUrl: "/",
    iconUrl: `${appUrl}/pwa-512x512.png`,
    maskableIconUrl: `${appUrl}/pwa-maskable-512x512.png`,
    appVersionName: "1.0.0",
    appVersionCode: 1,
    generator: "Bubblewrap 1.21.0 / EletroGestão PWA Generator",
  };
  zip.file("twa-bubblewrap.json", JSON.stringify(twaConfig, null, 2));

  // 7. Shell Script for automated APK build via Bubblewrap
  const shellScript = `#!/usr/bin/env bash
# Script para gerar APK Android via Google Bubblewrap CLI
echo "============================================="
echo " Gerador de APK Android Nativo - EletroGestão"
echo "============================================="
echo "1. Verificando NodeJS e Bubblewrap..."
if ! command -v npx &> /dev/null; then
    echo "Erro: NodeJS / npx não encontrado. Instale o NodeJS primeiro."
    exit 1
fi

echo "2. Inicializando projeto TWA com o Manifesto PWA oficial..."
npx @bubblewrap/cli init --manifest="${appUrl}/manifest.webmanifest"

echo "3. Compilando arquivo APK assinado para Android..."
npx @bubblewrap/cli build

echo "Sucesso! O arquivo .apk foi gerado na pasta de saída."
`;
  zip.file("gerar-apk-android.sh", shellScript);

  // 8. Windows Batch file for APK build
  const batScript = `@echo off
echo =============================================
echo  Gerador de APK Android Nativo - EletroGestao
echo =============================================
echo 1. Inicializando projeto TWA com o Manifesto PWA oficial...
call npx @bubblewrap/cli init --manifest="${appUrl}/manifest.webmanifest"
echo 2. Compilando APK assinado...
call npx @bubblewrap/cli build
echo Concluido!
pause
`;
  zip.file("gerar-apk-android.bat", batScript);

  // 9. Manual de Instruções LEIAME
  const readme = `======================================================================
  ELETROGESTÃO - PACOTE DE ARQUIVOS PWA & GUIA DE INSTALAÇÃO NATIVA
======================================================================

Este pacote contém todos os arquivos de configuração, manifesto e atalhos 
para instalar o EletroGestão como aplicativo nativo no Android, Windows, 
Linux ou iOS.

URL DA APLICAÇÃO:
${appUrl}

----------------------------------------------------------------------
1. INSTALAÇÃO NO ANDROID (WebAPK Nativo - Sem compilação)
----------------------------------------------------------------------
No Android, você NÃO precisa compilar manualmente para ter um aplicativo nativo:
1. Abra o Google Chrome no seu celular.
2. Acesse a URL: ${appUrl}
3. Toque no botão "Instalar Aplicativo" na tela ou no menu de 3 pontinhos (⋮).
4. Selecione "Instalar aplicativo".
5. O Android irá compilar e assinar automaticamente o WebAPK nativo do app,
   colocando o ícone do EletroGestão na sua gaveta de aplicativos.
   Ele funciona 100% offline no chão de fábrica!

----------------------------------------------------------------------
2. GERAR ARQUIVO .APK / .AAB PARA DISTRIBUIÇÃO CORPORATIVA OU GOOGLE PLAY
----------------------------------------------------------------------
Método A (PWABuilder - 1 Clique sem código):
1. Acesse: https://www.pwabuilder.com
2. Digite a URL: ${appUrl}
3. Clique em "Package for stores" > "Android".
4. Baixe o arquivo .apk pronto para instalar ou o .aab para a Play Store.

Método B (Google Bubblewrap CLI):
1. Abra o terminal nesta pasta descompactada.
2. Execute:
   bash gerar-apk-android.sh    (no Linux / Mac)
   ou
   gerar-apk-android.bat       (no Windows)

----------------------------------------------------------------------
3. INSTALAÇÃO NO COMPUTADOR (WINDOWS / LINUX / MAC)
----------------------------------------------------------------------
- Windows: Dê duplo clique em "EletroGestao-Windows.url" ou "Instalar-EletroGestao.html".
  No navegador Google Chrome ou Edge, clique no ícone de monitor na barra de endereços
  para instalar como app desktop de janela independente.
- Linux: Utilize o atalho "eletrogestao.desktop".

----------------------------------------------------------------------
CONTEÚDO DESTE PACOTE:
- manifest.webmanifest : Manifesto PWA oficial
- manifest.json        : Manifesto em JSON padrão
- twa-bubblewrap.json  : Configuração oficial do Android TWA
- gerar-apk-android.sh : Script bash para gerar APK no Linux/Mac
- gerar-apk-android.bat: Script batch para gerar APK no Windows
- Instalar-EletroGestao.html : Inicializador HTML direto
- EletroGestao-Windows.url : Atalho para Desktop
- eletrogestao.desktop : Lançador para distribuições Linux
======================================================================
`;
  zip.file("LEIAME-INSTALACAO-PWA-E-APK.txt", readme);

  // Generate ZIP blob
  const zipBlob = await zip.generateAsync({ type: "blob" }, (metadata) => {
    if (onProgress) {
      onProgress(Math.round(metadata.percent));
    }
  });

  triggerDownload(zipBlob, "eletrogestao-pwa-pacote-instalador.zip");
};
