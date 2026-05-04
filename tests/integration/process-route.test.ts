/**
 * @jest-environment node
 */
import { POST } from "@/app/api/process/route";
import { uploadPdfToStorage } from "@/lib/server/storageUpload";
import { analyzeWithBaseApproach } from "@/lib/server/baseapproach";
import { analyzeWithBestApproach } from "@/lib/server/bestapproach";

jest.mock("@/lib/server/storageUpload", () => ({
  uploadPdfToStorage: jest
    .fn()
    .mockResolvedValue("https://storage.example.com/uploaded.pdf?sig=test"),
}));

jest.mock("@/lib/server/baseapproach", () => ({
  analyzeWithBaseApproach: jest
    .fn()
    .mockResolvedValue({ approach: "base", pages: 2 }),
}));

jest.mock("@/lib/server/bestapproach", () => ({
  analyzeWithBestApproach: jest
    .fn()
    .mockResolvedValue({ approach: "best", fields: { name: "Alice" } }),
}));

function createMockRequest(file?: Blob, approach?: "base" | "best" | "other") {
  const formData = new FormData();
  if (file) {
    formData.append("file", file, "test.pdf");
  }
  if (approach) {
    formData.append("approach", approach);
  }

  return new Request("http://localhost:3000/api/process", {
    method: "POST",
    body: formData,
  });
}

describe("POST /api/process", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 400 when no file is provided", async () => {
    const req = createMockRequest();
    const res = await POST(req as Parameters<typeof POST>[0]);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("No file provided");
  });

  it("returns 400 for non-PDF files", async () => {
    const file = new Blob(["text"], { type: "text/plain" });
    const req = createMockRequest(file, "base");
    const res = await POST(req as Parameters<typeof POST>[0]);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("Only PDF files are accepted");
  });

  it("returns 400 for invalid approach", async () => {
    const file = new Blob(["%PDF-1.4"], { type: "application/pdf" });
    const req = createMockRequest(file, "other");
    const res = await POST(req as Parameters<typeof POST>[0]);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("Approach must be either 'base' or 'best'");
  });

  it("uploads PDF first and then runs base approach", async () => {
    const file = new Blob(["%PDF-1.4"], { type: "application/pdf" });
    const req = createMockRequest(file, "base");
    const res = await POST(req as Parameters<typeof POST>[0]);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ approach: "base", pages: 2 });
    expect(uploadPdfToStorage).toHaveBeenCalledTimes(1);
    expect(analyzeWithBaseApproach).toHaveBeenCalledWith(
      "https://storage.example.com/uploaded.pdf?sig=test",
    );
  });

  it("uploads PDF first and then runs best approach", async () => {
    const file = new Blob(["%PDF-1.4"], { type: "application/pdf" });
    const req = createMockRequest(file, "best");
    const res = await POST(req as Parameters<typeof POST>[0]);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ approach: "best", fields: { name: "Alice" } });
    expect(uploadPdfToStorage).toHaveBeenCalledTimes(1);
    expect(analyzeWithBestApproach).toHaveBeenCalledWith(
      "https://storage.example.com/uploaded.pdf?sig=test",
    );
  });
});
