import { analyzeWithBestApproach } from "@/lib/server/bestapproach";
import { analyzeByUrl } from "@/lib/server/documentIntelligence";

jest.mock("@/lib/server/documentIntelligence", () => ({
  analyzeByUrl: jest.fn().mockResolvedValue({ mocked: true }),
}));

describe("analyzeWithBestApproach", () => {
  const originalEnv = process.env.AZURE_DOCUMENT_INTELLIGENCE_BEST_MODEL_ID;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.AZURE_DOCUMENT_INTELLIGENCE_BEST_MODEL_ID = "custom-model-id";
  });

  afterAll(() => {
    process.env.AZURE_DOCUMENT_INTELLIGENCE_BEST_MODEL_ID = originalEnv;
  });

  it("calls analyzeByUrl with custom model id from env", async () => {
    const result = await analyzeWithBestApproach("https://file.example.com/doc.pdf");

    expect(analyzeByUrl).toHaveBeenCalledWith({
      modelId: "custom-model-id",
      fileUrl: "https://file.example.com/doc.pdf",
    });
    expect(result).toEqual({ mocked: true });
  });

  it("throws when model id env var is missing", async () => {
    delete process.env.AZURE_DOCUMENT_INTELLIGENCE_BEST_MODEL_ID;

    await expect(
      analyzeWithBestApproach("https://file.example.com/doc.pdf"),
    ).rejects.toThrow(
      "Missing required environment variable: AZURE_DOCUMENT_INTELLIGENCE_BEST_MODEL_ID",
    );
  });
});
