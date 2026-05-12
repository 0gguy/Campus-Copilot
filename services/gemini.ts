import {
  GoogleGenerativeAI,
  HarmBlockThreshold,
  HarmCategory,
} from "@google/generative-ai";

// gemini-2.0-flash is deprecated and often shows free-tier quota "limit: 0".
// Use a current stable model; override with GEMINI_MODEL in .env.local if needed.
const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

function getGenAI() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error(
      "GEMINI_API_KEY is missing. Add it to .env.local (server-only, no NEXT_PUBLIC_ prefix)."
    );
  }
  return new GoogleGenerativeAI(key);
}

const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
];

export async function generateFromText(prompt: string) {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({
    model: MODEL,
    safetySettings,
  });
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return text;
}

export async function generateFromPdfBase64(
  base64: string,
  prompt: string
) {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({
    model: MODEL,
    safetySettings,
  });
  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: "application/pdf",
        data: base64,
      },
    },
    { text: prompt },
  ]);
  return result.response.text();
}

export async function generateFromImageBase64(
  mimeType: string,
  base64: string,
  prompt: string
) {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({
    model: MODEL,
    safetySettings,
  });
  const result = await model.generateContent([
    {
      inlineData: {
        mimeType,
        data: base64,
      },
    },
    { text: prompt },
  ]);
  return result.response.text();
}
