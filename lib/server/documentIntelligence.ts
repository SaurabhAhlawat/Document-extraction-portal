import DocumentIntelligence, {
  getLongRunningPoller,
  isUnexpected,
} from "@azure-rest/ai-document-intelligence";

interface AnalyzeByUrlInput {
  modelId: string;
  fileUrl: string;
}

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export async function analyzeByUrl({
  modelId,
  fileUrl,
}: AnalyzeByUrlInput): Promise<unknown> {
  if (!fileUrl) {
    throw new Error("A file URL is required for document analysis");
  }

  const endpoint = getRequiredEnv("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT");
  const key = getRequiredEnv("AZURE_DOCUMENT_INTELLIGENCE_KEY");

  const client = DocumentIntelligence(endpoint, { key });
  const initialResponse = await client
    .path("/documentModels/{modelId}:analyze", modelId)
    .post({
      contentType: "application/json",
      body: {
        urlSource: fileUrl,
      },
    });

  if (isUnexpected(initialResponse)) {
    throw new Error(
      initialResponse.body?.error?.message ?? "Document analysis request failed",
    );
  }

  const poller = getLongRunningPoller(client, initialResponse);
  const finalResponse = await poller.pollUntilDone();
  const responseBody = finalResponse.body as { analyzeResult?: unknown };

  return responseBody.analyzeResult;
}
