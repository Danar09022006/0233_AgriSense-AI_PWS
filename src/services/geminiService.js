import { GoogleGenAI } from "@google/genai";
import env from "../config/env.js";
import { AppError } from "../utils/errors.js";

const DIAGNOSIS_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    disease_name: {
      type: "string",
      description: "Nama penyakit atau kondisi tanaman dalam Bahasa Indonesia",
    },
    confidence_score: {
      type: "number",
      description: "Tingkat keyakinan AI dalam persentase antara 0 hingga 100",
    },
    symptoms: {
      type: "string",
      description: "Deskripsi gejala visual yang terdeteksi pada citra daun",
    },
    treatment_recommendation: {
      type: "string",
      description: "Rekomendasi penanganan awal yang praktis dan aman dalam Bahasa Indonesia",
    },
  },
  required: ["disease_name", "confidence_score", "symptoms", "treatment_recommendation"],
};

const FAST_GENERATION_CONFIG = {
  thinking_level: "minimal",
};

let genAiClient = null;

function getClient() {
  if (!env.gemini.apiKey) {
    throw new AppError("GEMINI_API_KEY is not configured on the server", 503);
  }
  if (!genAiClient) {
    genAiClient = new GoogleGenAI({ apiKey: env.gemini.apiKey });
  }
  return genAiClient;
}

function mapGeminiError(err) {
  if (err instanceof AppError) {
    return err;
  }
  const status = Number(err?.status || err?.statusCode || 0);
  const message = err?.message || "Gemini AI request failed";

  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(message)) {
    return new AppError(
      "Batas kuota / rate limit Gemini API sementara tercapai. Silakan coba lagi beberapa saat lagi.",
      429,
    );
  }
  if (status === 401 || status === 403 || /API_KEY|API key|PERMISSION_DENIED/i.test(message)) {
    return new AppError(
      "Konfigurasi GEMINI_API_KEY tidak valid atau tidak memiliki izin akses model.",
      502,
    );
  }
  if (status === 404 || /not found/i.test(message)) {
    return new AppError(
      `Model Gemini (${env.gemini.model}) tidak ditemukan. Periksa variabel GEMINI_MODEL.`,
      502,
    );
  }
  return new AppError(`Gemini AI error: ${message}`, 502);
}

export async function analyzePlantDisease({ base64Image, mimeType, plantName, species }) {
  const client = getClient();

  const prompt = [
    "Anda adalah pakar agronomi dan fitopatologi tanaman.",
    `Analisis foto daun tanaman berikut (Nama: ${plantName || "Tidak diketahui"}, Spesies: ${species || "Tidak diketahui"}).`,
    "Identifikasi apakah tanaman sehat atau terserang hama/penyakit, berikan confidence_score (0-100), jelaskan symptoms (gejala visual), dan berikan treatment_recommendation (rekomendasi penanganan awal dalam Bahasa Indonesia).",
    'Jika foto menunjukkan daun sehat, isi disease_name dengan "Tanaman Sehat" dan berikan saran perawatan preventif.',
  ].join(" ");

  let interaction;
  try {
    interaction = await client.interactions.create({
      model: env.gemini.model,
      generation_config: FAST_GENERATION_CONFIG,
      input: [
        { type: "text", text: prompt },
        { type: "image", data: base64Image, mime_type: mimeType },
      ],
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: DIAGNOSIS_RESPONSE_SCHEMA,
      },
    });
  } catch (err) {
    throw mapGeminiError(err);
  }

  const rawText = interaction.output_text;
  if (!rawText) {
    throw new AppError("Gemini AI did not return a diagnosis response", 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new AppError("Failed to parse structured JSON from Gemini AI", 502);
  }

  const rawScore = Number(parsed.confidence_score);
  const confidenceScore = Number.isFinite(rawScore)
    ? Math.min(100, Math.max(0, Math.round(rawScore * 100) / 100))
    : 0;

  return {
    disease_name: String(parsed.disease_name || "Tidak Teridentifikasi").slice(0, 150),
    confidence_score: confidenceScore,
    symptoms: String(parsed.symptoms || "Gejala tidak dapat dipastikan dari gambar."),
    treatment_recommendation: String(
      parsed.treatment_recommendation || "Konsultasikan dengan pakar agronomi setempat.",
    ),
  };
}
