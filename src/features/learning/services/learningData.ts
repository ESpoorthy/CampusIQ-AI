import { addDoc, collection, getDocs, limit, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../services/firebase';

export interface LearningRecord {
  id: string;
  type: 'activity' | 'subject_progress' | 'flashcard_progress' | 'game_result' | 'achievement' | 'chat_message';
  createdAt: Date;
  subject?: string;
  durationMinutes?: number;
  question?: string;
  answer?: string;
  game?: string;
  score?: number;
  total?: number;
  topic?: string;
  cardIndex?: number;
  role?: 'user' | 'assistant';
  content?: string;
  title?: string;
}

type RecordInput = Omit<LearningRecord, 'id' | 'createdAt'>;

export async function recordLearning(uid: string, record: RecordInput): Promise<void> {
  await addDoc(collection(db, 'users', uid, 'learning'), { ...record, createdAt: serverTimestamp() });
}

export async function listLearningRecords(uid: string, max = 300): Promise<LearningRecord[]> {
  const records = await getDocs(query(collection(db, 'users', uid, 'learning'), orderBy('createdAt', 'desc'), limit(max)));
  return records.docs.map((item) => {
    const data = item.data();
    return { id: item.id, ...data, createdAt: data.createdAt?.toDate?.() ?? new Date() } as LearningRecord;
  });
}
