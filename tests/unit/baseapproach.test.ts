import { analyzeWithBaseApproach } from "@/lib/server/baseapproach";
import { analyzeByUrl } from "@/lib/server/documentIntelligence";

jest.mock("@/lib/server/documentIntelligence", () => ({
  analyzeByUrl: jest.fn().mockResolvedValue({ mocked: true }),
}));

describe("analyzeWithBaseApproach", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls analyzeByUrl with prebuilt-read model", async () => {
    const result = await analyzeWithBaseApproach(
      "https://file.example.com/doc.pdf",
    );

    expect(analyzeByUrl).toHaveBeenCalledWith({
      modelId: "prebuilt-read",
      fileUrl: "https://file.example.com/doc.pdf",
    });
    expect(result).toEqual({ mocked: true });
  });
});
