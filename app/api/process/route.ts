import { NextRequest, NextResponse } from "next/server";
import { uploadPdfToStorage } from "@/lib/server/storageUpload";
import { analyzeWithBaseApproach } from "@/lib/server/baseapproach";
import { analyzeWithBestApproach } from "@/lib/server/bestapproach";

type Approach = "base" | "best";

function isApproach(value: FormDataEntryValue | null): value is Approach {
  return value === "base" || value === "best";
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const approach = formData.get("approach");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are accepted" },
        { status: 400 },
      );
    }

    if (!isApproach(approach)) {
      return NextResponse.json(
        { error: "Approach must be either 'base' or 'best'" },
        { status: 400 },
      );
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const fileName =
      "name" in file && typeof file.name === "string"
        ? file.name
        : "uploaded-document.pdf";
    const fileUrl = await uploadPdfToStorage({
      fileBuffer,
      fileName,
      contentType: file.type,
    });

    const result =
      approach === "base"
        ? await analyzeWithBaseApproach(fileUrl)
        : await analyzeWithBestApproach(fileUrl);

    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
