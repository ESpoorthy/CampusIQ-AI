import mammoth from 'mammoth';
import { extractText } from 'unpdf';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/gi,
  /disregard\s+(all\s+)?(previous|prior|system)\s+(instructions?|prompts?)/gi,
  /you\s+are\s+now\s+(a|an|in)\s+/gi,
  /system\s*:\s*/gi,
  /assistant\s*:\s*/gi,
  /<\|im_start\|>|<\|im_end\|>|<\|system\|>/gi,
  /reveal\s+(your\s+)?(system\s+prompt|api\s+key|environment\s+variables)/gi,
];

export function sanitizeDocumentText(raw: string): {
  sanitized: string;
  flaggedPatterns: number;
} {
  let flaggedPatterns = 0;
  let cleaned = raw
    .replace(/\u0000/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ ]{3,}/g, '  ')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();

  for (const pattern of INJECTION_PATTERNS) {
    const matches = cleaned.match(pattern);
    if (matches) {
      flaggedPatterns += matches.length;
      cleaned = cleaned.replace(pattern, '[filtered-instruction]');
    }
  }

  return { sanitized: cleaned, flaggedPatterns };
}

export function chunkText(text: string, maxChunkSize = 900, overlap = 160): string[] {
  const normalized = text.trim();
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    if (para.length > maxChunkSize) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      // Split long paragraph by sentence or fixed window
      let start = 0;
      while (start < para.length) {
        const end = Math.min(start + maxChunkSize, para.length);
        const slice = para.slice(start, end).trim();
        if (slice) chunks.push(slice);
        if (end >= para.length) break;
        start = Math.max(end - overlap, start + 1);
      }
      continue;
    }

    const candidate = current ? `${current}\n\n${para}` : para;
    if (candidate.length <= maxChunkSize) {
      current = candidate;
    } else {
      if (current) chunks.push(current.trim());
      const tail = current.slice(-overlap).trim();
      current = tail && tail.length + para.length + 2 <= maxChunkSize ? `${tail}\n\n${para}` : para;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks.slice(0, 200);
}

export async function extractTextFromBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
): Promise<string> {
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.pdf') || mimeType === 'application/pdf') {
    const result = await extractText(new Uint8Array(buffer), { mergePages: true });
    const raw: string | string[] = result.text as string | string[];
    return Array.isArray(raw) ? raw.join('\n') : String(raw ?? '');
  }

  if (
    lower.endsWith('.docx') ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value ?? '';
  }

  if (
    lower.endsWith('.txt') ||
    lower.endsWith('.md') ||
    lower.endsWith('.csv') ||
    lower.endsWith('.json') ||
    mimeType.startsWith('text/')
  ) {
    return buffer.toString('utf-8');
  }

  throw new Error('Unsupported document format. Upload PDF, DOCX, TXT, MD, or CSV files.');
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
