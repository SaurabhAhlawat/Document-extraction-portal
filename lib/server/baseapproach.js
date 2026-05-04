import { analyzeByUrl } from "@/lib/server/documentIntelligence";

export async function analyzeWithBaseApproach(fileUrl) {
  return analyzeByUrl({
    modelId: "prebuilt-read",
    fileUrl,
  });
}
