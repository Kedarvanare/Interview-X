import * as pdfParse from "pdf-parse";
const pdf = (pdfParse as any).default || pdfParse;
import mammoth from "mammoth";

export async function extractTextFromBuffer(buffer: Buffer, mimetype: string): Promise<string> {
  if (mimetype === "application/pdf") {
    const data = await pdf(buffer);
    return data.text;
  } else if (
    mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const data = await mammoth.extractRawText({ buffer });
    return data.value;
  } else {
    throw new Error("Unsupported file type. Please upload a PDF or DOCX file.");
  }
}
