import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import {
  buildDocumentAnalysis,
  summarizeDocumentFindings,
} from "../../../lib/textAnalysis";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const toBuffer = async (file: File) => {
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

const extractText = async (file: File) => {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const buffer = await toBuffer(file);
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }
  if (name.endsWith(".docx") || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const arrayBuffer = await file.arrayBuffer();
    const { value } = await mammoth.extractRawText({ arrayBuffer });
    return value;
  }
  if (name.endsWith(".txt") || name.endsWith(".md") || file.type.startsWith("text/")) {
    const buffer = await toBuffer(file);
    return buffer.toString("utf-8");
  }

  throw new Error("Unsupported file type");
};

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const uploads = form.getAll("files");

    if (uploads.length === 0) {
      return NextResponse.json(
        { error: "No files provided" },
        { status: 400 },
      );
    }

    const processed = [];
    for (const entry of uploads) {
      if (!(entry instanceof File)) {
        continue;
      }

      if (entry.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            error: `File ${entry.name} exceeds the maximum size of 10 MB.`,
          },
          { status: 413 },
        );
      }

      try {
        const text = await extractText(entry);
        processed.push(
          buildDocumentAnalysis(entry.name, entry.size, entry.type, text),
        );
      } catch (error) {
        console.error("Failed to parse document", entry.name, error);
        return NextResponse.json(
          {
            error: `Unable to process ${entry.name}. Ensure the file is not encrypted and try again.`,
          },
          { status: 422 },
        );
      }
    }

    const combinedFindings = summarizeDocumentFindings(processed);

    return NextResponse.json({
      documents: processed,
      combinedFindings,
    });
  } catch (error) {
    console.error("Document analysis error", error);
    return NextResponse.json(
      { error: "Failed to analyze documents. Please retry." },
      { status: 500 },
    );
  }
}
