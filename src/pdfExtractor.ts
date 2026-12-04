// PDF text extraction using pdfjs-dist (client-side only, no data leaves the browser)
import * as pdfjs from 'pdfjs-dist';

// Point the worker to the bundled worker from node_modules
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  error?: string;
}

export async function extractTextFromPdf(file: File): Promise<PdfExtractionResult> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    const pageCount = pdf.numPages;

    if (pageCount === 0) {
      return { text: '', pageCount: 0, error: 'PDF has no pages.' };
    }

    const pageTexts: string[] = [];
    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ');
      pageTexts.push(pageText);
    }

    const fullText = pageTexts.join('\n');

    if (!fullText.trim()) {
      return {
        text: '',
        pageCount,
        error: 'No readable text found. The PDF may be image-based or encrypted.',
      };
    }

    return { text: fullText, pageCount };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { text: '', pageCount: 0, error: `Failed to read PDF: ${message}` };
  }
}
