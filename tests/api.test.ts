import http from 'http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../server';

describe('CampusIQ Express Backend API', () => {
  let server: http.Server;
  let baseUrl = '';

  beforeAll(async () => {
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it('serves /api/health without leaking API key values', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; aiConfigured: boolean };
    expect(body.status).toBe('ok');
    expect(typeof body.aiConfigured).toBe('boolean');
    expect(JSON.stringify(body)).not.toContain('AIza');
  });

  it('serves OpenAPI specification at /api/docs/openapi.json', async () => {
    const res = await fetch(`${baseUrl}/api/docs/openapi.json`);
    expect(res.status).toBe(200);
    const spec = (await res.json()) as { openapi: string; paths: Record<string, unknown> };
    expect(spec.openapi).toBe('3.0.3');
    expect(spec.paths['/api/chat/ask']).toBeDefined();
    expect(spec.paths['/api/learning/answer']).toBeDefined();
    expect(spec.paths['/api/career/recommend']).toBeDefined();
  });

  it('rejects unauthenticated requests to protected AI, RAG, and Career endpoints', async () => {
    const endpoints = [
      '/api/rag/ingest',
      '/api/rag/embed-query',
      '/api/chat/ask',
      '/api/learning/answer',
      '/api/career/recommend',
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      expect(res.status).toBe(401);
    }
  });

  it('rejects malformed Bearer tokens cleanly with 401', async () => {
    const res = await fetch(`${baseUrl}/api/chat/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer invalid.jwt.token',
      },
      body: JSON.stringify({ message: 'Hello' }),
    });
    expect(res.status).toBe(401);
  });

  it('returns JSON 404 for unknown /api/* endpoints instead of HTML', async () => {
    const res = await fetch(`${baseUrl}/api/nonexistent-endpoint`);
    expect(res.status).toBe(404);
    expect(res.headers.get('content-type')).toContain('application/json');
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe('API endpoint not found.');
  });
});
