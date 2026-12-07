import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ addDoc: vi.fn(), collection: vi.fn(), serverTimestamp: vi.fn() }));
vi.mock('../src/services/firebase', () => ({ db: { name: 'campusiq-test-db' } }));
vi.mock('firebase/firestore', () => ({
  addDoc: mocks.addDoc,
  collection: mocks.collection,
  serverTimestamp: mocks.serverTimestamp,
}));

import { recordLearning } from '../src/features/learning/services/learningData';

describe('Learning Hub persistence path', () => {
  beforeEach(() => { vi.clearAllMocks(); mocks.serverTimestamp.mockReturnValue('server-time'); mocks.collection.mockReturnValue('user-learning-collection'); });

  it('writes learning records under the UID-scoped CampusIQ learning collection', async () => {
    mocks.addDoc.mockResolvedValue({ id: 'record-1' });
    await recordLearning('firebase-user-123', { type: 'game_result', game: 'visual', score: 4, total: 5 });
    expect(mocks.collection).toHaveBeenCalledWith({ name: 'campusiq-test-db' }, 'users', 'firebase-user-123', 'learning');
    expect(mocks.addDoc).toHaveBeenCalledWith('user-learning-collection', {
      type: 'game_result', game: 'visual', score: 4, total: 5, createdAt: 'server-time',
    });
  });
});
