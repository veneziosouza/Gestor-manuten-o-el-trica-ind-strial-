import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Lazy Gemini client helper
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "EletroGestão Industrial",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Explicit manifest route for Android WebAPK & Bubblewrap
app.get(["/manifest.webmanifest", "/manifest.json"], (_req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "manifest.webmanifest"), {
    headers: { "Content-Type": "application/manifest+json" },
  });
});

// Helper to call Gemini with model fallback
async function generateWithGeminiFallback(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
  }
) {
  const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      if (response && response.text) {
        return response;
      }
    } catch (err: any) {
      console.warn(`Tentativa com modelo ${model} falhou:`, err?.message || err);
      lastError = err;
      continue;
    }
  }

  throw lastError || new Error("Serviço de IA indisponível");
}

// ----------------------------------------------------
// 1. INDUSTRIAL AI DIAGNOSTIC ENGINE (NBR 5410 / NR-10)
// ----------------------------------------------------
app.post("/api/diagnose", async (req, res) => {
  const { motor, components, symptoms, measurements, manuals } = req.body;

  // Domain Rule-Based Fallback
  const generateRuleBasedDiagnostic = () => {
    const inCurrent = motor?.nominalCurrent || 20;
    const cR = measurements?.currentR || inCurrent;
    const cS = measurements?.currentS || inCurrent;
    const cT = measurements?.currentT || inCurrent;
    const maxCurrent = Math.max(cR, cS, cT);
    const minCurrent = Math.min(cR, cS, cT);
    const unbalance = ((maxCurrent - minCurrent) / (((cR + cS + cT) / 3) || 1)) * 100;
    const vib = measurements?.vibrationRMS || 1.5;
    const ins = measurements?.insulationResistanceMOhm || 500;
    const temp = measurements?.temperatureCelsius || 60;

    let probableCause = "Operação com parâmetros dentro da curva de estabilidade normal.";
    let severityLevel: "BAIXA" | "MÉDIA" | "ALTA" | "CRÍTICA" = "BAIXA";
    const actionPlan: string[] = [];

    if (unbalance > 8) {
      probableCause = `Desequilíbrio de corrente de ${unbalance.toFixed(1)}% entre as fases R, S e T (limite máx. 5% pela NBR 17094). Causa provável: mau contato nos contatos principais do contator de força ou desbalanceamento na rede trifásica.`;
      severityLevel = "ALTA";
      actionPlan.push("Executar bloqueio LOTO no CCM antes de abrir a gaveta.");
      actionPlan.push("Medir queda de tensão e resistência ôhmica nos polos de força do contator.");
      actionPlan.push("Reapertar os bornes do bloco terminal na caixa de ligação do motor com torquímetro.");
    } else if (maxCurrent > inCurrent * 1.15) {
      probableCause = `Sobrecarga mecânica contínua operando com ${(maxCurrent - inCurrent).toFixed(1)}A acima da corrente nominal de placa (${inCurrent}A). Fator de serviço excedido.`;
      severityLevel = "ALTA";
      actionPlan.push("Verificar emperramento ou atrito mecânico na máquina acoplada (rotor/bomba/redutor).");
      actionPlan.push("Conferir curva de disparo do disjuntor-motor e ajuste do relé térmico.");
    } else if (vib > 4.5) {
      probableCause = `Nível de vibração elevado de ${vib} mm/s (Zona C da norma ISO 10816-3). Risco de fadiga mecânica prematura e danos severos às pistas dos rolamentos.`;
      severityLevel = "MÉDIA";
      actionPlan.push("Inspecionar lubrificação dos mancais e verificar folga axial no acoplamento elástico.");
      actionPlan.push("Programar alinhamento a laser dos eixos e análise espectral de vibração (FFT).");
    } else if (ins < 20) {
      probableCause = `Resistência de isolamento crítica de ${ins} MΩ (abaixo do limiar seguro de 20 MΩ estipulado pela NBR 5383 e IEEE 43). Umidade interna ou degradação do verniz dielétrico.`;
      severityLevel = "CRÍTICA";
      actionPlan.push("Desenergização imediata com cadeado de segurança e emissão de PTE para teste.");
      actionPlan.push("Desconectar cabos de alimentação e aplicar megômetro diretamente nas bobinas U, V, W isoladas.");
      actionPlan.push("Executar processo de secagem em estufa ou substituição do estator.");
    } else {
      actionPlan.push("Manter rotina de inspeção periódica conforme plano de manutenção preventiva.");
      actionPlan.push("Garantir desobstrução das aletas de refrigeração e da hélice do ventilador.");
    }

    return {
      probableCause,
      severityLevel,
      safetyWarning:
        "ATENÇÃO NR-10 OBRIGATÓRIA: Nunca realize medições de resistência ôhmica ou inspeções com o circuito energizado. Aplique o bloqueio mecânico (LOTO) e teste ausência de tensão com multímetro CAT IV.",
      immediateSafetyInstructions: [
        "Desligar a manopla rotativa do disjuntor no CCM correspondente.",
        "Fixar garra de bloqueio e cadeado pessoal de segurança NR-10.",
        "Efetuar medição fase-fase e fase-terra com instrumento certificado (Tensão = 0V).",
      ],
      fieldActionPlan: actionPlan,
      manualCitations: (manuals || []).map((m: any) => ({
        documentTitle: m.title || "Manual Técnico do Equipamento",
        parameterOrSection: "Seção de Falhas e Diagnóstico",
        relevance: "Recomendações de verificação para as grandezas registradas em campo.",
      })),
      preventiveRecommendations: [
        "Realizar termografia periódica no painel CCM com carga plena.",
        "Verificar o aperto de todos os terminais com torquímetro calibrado a cada 6 meses.",
      ],
    };
  };

  const ai = getGeminiClient();
  if (!ai) {
    return res.json(generateRuleBasedDiagnostic());
  }

  try {
    const prompt = `Você é um Engenheiro Eletricista Sênior e Especialista em Manutenção Industrial, Proteção de Motores Elétricos, Acionamentos (Inversores WEG/Schneider/Siemens) e Normas Técnicas (NBR 5410, NBR 17094, NBR 5383 e NR-10).

Analise o seguinte equipamento e as medições de campo:

EQUIPAMENTO:
- TAG: ${motor?.tag} - ${motor?.name}
- Categoria: ${motor?.category}
- Potência: ${motor?.powerCV} CV (${motor?.powerKW} kW)
- Tensão Nominal: ${motor?.nominalVoltage} V
- Corrente Nominal (In): ${motor?.nominalCurrent} A
- Tipo de Partida: ${motor?.starterType}
- Painel / Gaveta CCM: ${motor?.panelTag}
- Rolamentos: Dianteiro ${motor?.driveBearing || "6208"}, Traseiro ${motor?.oppositeDriveBearing || "6207"}

COMPONENTES ASSOCIADOS NO PAINEL:
${JSON.stringify(components || [], null, 2)}

SINTOMAS OBSERVADOS EM CAMPO:
"${symptoms || "Sem sintomas adicionais relatados."}"

MEDIÇÕES OPERACIONAIS ATUAIS:
- Corrente Fase R: ${measurements?.currentR || motor?.nominalCurrent} A
- Corrente Fase S: ${measurements?.currentS || motor?.nominalCurrent} A
- Corrente Fase T: ${measurements?.currentT || motor?.nominalCurrent} A
- Temperatura na Carcaça: ${measurements?.temperatureCelsius || 60} °C
- Vibração Global RMS: ${measurements?.vibrationRMS || 1.5} mm/s (ISO 10816)
- Resistência de Isolação (Megômetro): ${measurements?.insulationResistanceMOhm || 500} MΩ

MANUAIS E DOCUMENTOS TÉCNICOS INDEXADOS:
${JSON.stringify(manuals || [], null, 2)}

TAREFA:
Produza um diagnóstico técnico especializado e estritamente orientado à segurança (NR-10) no formato JSON estruturado com:
1. probableCause: Descrição técnica clara da causa raiz mais provável (ex: desequilíbrio de fase, sobrecarga, quebra de gaiola, fadiga de rolamento, falha de parametrização de rampa no inversor).
2. severityLevel: "BAIXA" | "MÉDIA" | "ALTA" | "CRÍTICA".
3. safetyWarning: Alerta explícito de perigo e cumprimento dos itens da NR-10 (LOTO, desenergização).
4. immediateSafetyInstructions: Lista de instruções de segurança pré-intervenção.
5. fieldActionPlan: Passos práticos que o eletricista deve realizar na bancada ou no CCM.
6. manualCitations: Lista de citações úteis dos manuais técnicos indexados.
7. preventiveRecommendations: Recomendações para evitar recorrência.`;

    const response = await generateWithGeminiFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            probableCause: { type: Type.STRING },
            severityLevel: {
              type: Type.STRING,
              enum: ["BAIXA", "MÉDIA", "ALTA", "CRÍTICA"],
            },
            safetyWarning: { type: Type.STRING },
            immediateSafetyInstructions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            fieldActionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            manualCitations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  documentTitle: { type: Type.STRING },
                  parameterOrSection: { type: Type.STRING },
                  relevance: { type: Type.STRING },
                },
                required: ["documentTitle", "relevance"],
              },
            },
            preventiveRecommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "probableCause",
            "severityLevel",
            "safetyWarning",
            "immediateSafetyInstructions",
            "fieldActionPlan",
            "preventiveRecommendations",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (err: any) {
    console.warn("Falha no diagnóstico com IA, usando motor de regras:", err?.message || err);
    return res.json(generateRuleBasedDiagnostic());
  }
});

// ----------------------------------------------------
// 2. ATTACHMENT OCR & AI EXTRACTION ENDPOINT
// ----------------------------------------------------
app.post("/api/attachments/extract-info", async (req, res) => {
  const { title, category, fileType, base64Data, equipmentTag } = req.body;

  const generateFallbackExtraction = () => {
    return {
      summary: `Documento técnico categorizado como ${category} para o equipamento ${equipmentTag || "industrial"}. O arquivo contém dados de especificação e operação do ativo.`,
      tags: ["industrial", category, equipmentTag || "equipamento", "eletrotécnica"],
      extractedSpecs: {
        powerKW: null,
        voltage: 380,
        ratedCurrent: null,
        bearingInfo: null,
      },
    };
  };

  const ai = getGeminiClient();
  if (!ai || !base64Data) {
    return res.json(generateFallbackExtraction());
  }

  try {
    const isImage = (fileType || "").startsWith("image/");
    const prompt = `Você é um Engenheiro Eletricista especialista em análise de documentação industrial e leitura de placas de motores e diagramas.
Analise este documento ou foto de placa ("${title}", categoria: ${category}) do equipamento "${equipmentTag}".
Extraia um resumo técnico das especificações encontradas, tags relevantes para pesquisa e parâmetros técnicos (Potência em kW, Tensão nominal, Corrente In, Rolamentos, se visíveis).`;

    let contents: any = prompt;
    if (isImage) {
      const cleanBase64 = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;
      contents = [
        {
          inlineData: {
            mimeType: fileType,
            data: cleanBase64,
          },
        },
        { text: prompt },
      ];
    }

    const response = await generateWithGeminiFallback(ai, {
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            extractedSpecs: {
              type: Type.OBJECT,
              properties: {
                powerKW: { type: Type.NUMBER },
                voltage: { type: Type.NUMBER },
                ratedCurrent: { type: Type.NUMBER },
                bearingInfo: { type: Type.STRING },
              },
            },
          },
          required: ["summary", "tags"],
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (err: any) {
    console.warn("Falha na extração de dados do anexo:", err?.message || err);
    return res.json(generateFallbackExtraction());
  }
});

// Development vs Production serving
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EletroGestão Industrial Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
