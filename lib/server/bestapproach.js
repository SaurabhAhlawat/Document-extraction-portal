import { analyzeByUrl } from "@/lib/server/documentIntelligence";

function getBestModelId() {
  const modelId = process.env.AZURE_DOCUMENT_INTELLIGENCE_BEST_MODEL_ID;
  if (!modelId) {
    throw new Error(
      "Missing required environment variable: AZURE_DOCUMENT_INTELLIGENCE_BEST_MODEL_ID",
    );
  }

  return modelId;
}

export async function analyzeWithBestApproach(fileUrl) {
  return analyzeByUrl({
    modelId: getBestModelId(),
    fileUrl,
  });
}