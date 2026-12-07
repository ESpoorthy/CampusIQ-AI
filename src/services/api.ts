import { auth } from './firebase';
import type { CareerAssessment, ChatCitation, KbChunk } from '../types/campusiq';

async function getAuthHeaders(): Promise<HeadersInit> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to perform this action.');
  }
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
  };
}

async function parseJsonResponse<T>(res: Response, fallbackMessage: string): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const rawBody = await res.text();

  if (!contentType.includes('application/json')) {
    throw new Error(
      res.ok
        ? fallbackMessage
        : `Service returned an unexpected response (HTTP ${res.status}). Please retry or check Settings > Secrets.`,
    );
  }

  let data: unknown;
  try {
    data = JSON.parse(rawBody);
  } catch {
    throw new Error(fallbackMessage);
  }

  if (!res.ok) {
    const errObj = data as { error?: string };
    throw new Error(errObj?.error || fallbackMessage);
  }

  return data as T;
}

export async function fetchApiHealth(): Promise<{ status: string; aiConfigured: boolean }> {
  const res = await fetch('/api/health');
  return parseJsonResponse<{ status: string; aiConfigured: boolean }>(
    res,
    'Unable to reach CampusIQ backend service.',
  );
}

export async function ingestDocumentApi(params: {
  file?: File;
  rawText?: string;
  fileName?: string;
}): Promise<{
  fileName: string;
  chunkCount: number;
  flaggedPatterns: number;
  aiMode: 'gemini' | 'lexical-fallback';
  chunks: { chunkIndex: number; content: string; embedding: number[] }[];
}> {
  const authHeaders = await getAuthHeaders();
  const formData = new FormData();
  if (params.file) {
    formData.append('file', params.file);
  }
  if (params.rawText) {
    formData.append('rawText', params.rawText);
  }
  if (params.fileName) {
    formData.append('fileName', params.fileName);
  }

  const res = await fetch('/api/rag/ingest', {
    method: 'POST',
    headers: authHeaders,
    body: formData,
  });

  return parseJsonResponse(res, 'Document processing failed.');
}

export async function embedQueryApi(query: string): Promise<{
  aiMode: 'gemini' | 'demo';
  embedding: number[];
}> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch('/api/rag/embed-query', {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  });
  return parseJsonResponse(res, 'Failed to embed query.');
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

export function rankChunksHybrid(
  query: string,
  queryEmbedding: number[],
  chunks: KbChunk[],
): Array<{
  docId: string;
  docTitle: string;
  category: string;
  content: string;
  score: number;
}> {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);

  const scored = chunks.map((chunk) => {
    const semScore = cosineSimilarity(queryEmbedding, chunk.embedding ?? []);
    const lowerContent = `${chunk.docTitle} ${chunk.category} ${chunk.content}`.toLowerCase();
    const lexicalHits = tokens.filter((tok) => lowerContent.includes(tok)).length;
    const lexicalScore = tokens.length ? lexicalHits / tokens.length : 0;

    // Blend semantic similarity (when dimensions match) with lexical overlap
    const hasCompatibleVectors =
      queryEmbedding.length > 0 &&
      Array.isArray(chunk.embedding) &&
      chunk.embedding.length === queryEmbedding.length;

    const combined = hasCompatibleVectors
      ? semScore * 0.72 + lexicalScore * 0.28
      : lexicalScore * 0.9;

    return {
      docId: chunk.docId,
      docTitle: chunk.docTitle,
      category: chunk.category,
      content: chunk.content,
      score: Math.min(1, Math.max(0, combined)),
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 6);
}

export async function askChatbotApi(params: {
  message: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  retrievedChunks: {
    docId: string;
    docTitle: string;
    category: string;
    content: string;
    score: number;
  }[];
  studentDepartment?: string;
}): Promise<{
  answer: string;
  confidence: 'high' | 'medium' | 'low';
  citations: ChatCitation[];
  aiConfigured: boolean;
}> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch('/api/chat/ask', {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  return parseJsonResponse(res, 'Failed to reach AI assistant.');
}

export async function generateCareerRecommendationsApi(
  assessment: Omit<CareerAssessment, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<{
  matches: Array<{
    careerTitle: string;
    overview: string;
    estimatedCompatibility: number;
    matchingSkills: string[];
    missingSkills: string[];
    qualifications: string[];
    technologies: string[];
    certifications: string[];
    learningResources: { title: string; provider: string; type: string }[];
    entryRoles: string[];
    industries: string[];
    growthOutlook: string;
    rationale: string;
    roadmapPhases: {
      phase: string;
      title: string;
      estimatedWeeks: number;
      items: { id: string; label: string; completed: boolean }[];
    }[];
  }>;
  aiEnhanced: boolean;
  disclaimer: string;
}> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch('/api/career/recommend', {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ assessment }),
  });
  return parseJsonResponse(res, 'Failed to compute career recommendations.');
}


export interface EngineeringAnswer {
  question: string; solution: string; steps: string[]; concepts: string[]; verification: string;
  tips: string[]; confidence: 'high' | 'medium' | 'low'; source: string; aiConfigured: boolean;
}

export async function askEngineeringTutorApi(question: string, subject?: string): Promise<EngineeringAnswer> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch('/api/learning/answer', {
    method: 'POST', headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, subject }), signal: AbortSignal.timeout(60_000),
  });
  return parseJsonResponse(res, 'Failed to reach the engineering tutor.');
}
