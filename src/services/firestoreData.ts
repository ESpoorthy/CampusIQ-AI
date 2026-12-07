import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { ingestDocumentApi } from './api';
import type {
  AcademicRecord,
  AcademicResource,
  Announcement,
  AuditLog,
  CampusEvent,
  CareerAssessment,
  CareerRecommendation,
  ChatMessage,
  ChatSession,
  EventRegistration,
  KbChunk,
  KbDocument,
  NotificationItem,
  SupportTicket,
  TicketMessage,
  UserProfile,
  UserRole,
} from '../types/campusiq';

export function makeId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function toMillis(val: unknown): number {
  if (!val) return 0;
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'object' && val !== null) {
    const maybeTs = val as { toMillis?: () => number; seconds?: number };
    if (typeof maybeTs.toMillis === 'function') return maybeTs.toMillis();
    if (typeof maybeTs.seconds === 'number') return maybeTs.seconds * 1000;
  }
  return 0;
}

// --- Audit Logging ---
export async function logAuditEvent(params: {
  actorId: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
}) {
  const id = makeId('log');
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      ...params,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Audit write failures are logged without crashing primary user workflow
    console.warn('Audit log write skipped:', err);
  }
}

// --- Announcements ---
export async function listAnnouncements(): Promise<Announcement[]> {
  try {
    const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Announcement));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'announcements');
  }
}

export async function createAnnouncement(
  data: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt'>,
) {
  const id = makeId('ann');
  try {
    await setDoc(doc(db, 'announcements', id), {
      ...data,
      publishedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `announcements/${id}`);
  }
}

export async function deleteAnnouncement(id: string) {
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
  }
}

export async function listReadAnnouncementIds(userId: string): Promise<Set<string>> {
  try {
    const q = query(
      collection(db, 'announcement_reads'),
      where('userId', '==', userId),
      limit(100),
    );
    const snap = await getDocs(q);
    return new Set(snap.docs.map((d) => String(d.data().announcementId)));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'announcement_reads');
  }
}

export async function markAnnouncementRead(userId: string, announcementId: string) {
  const readId = `${userId}_${announcementId}`;
  try {
    await setDoc(doc(db, 'announcement_reads', readId), {
      userId,
      announcementId,
      readAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `announcement_reads/${readId}`);
  }
}

// --- Events ---
export async function listEvents(): Promise<CampusEvent[]> {
  try {
    const q = query(collection(db, 'events'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as CampusEvent));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'events');
  }
}

export async function createEvent(data: Omit<CampusEvent, 'id' | 'createdAt' | 'updatedAt'>) {
  const id = makeId('evt');
  try {
    await setDoc(doc(db, 'events', id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `events/${id}`);
  }
}

export async function deleteEvent(id: string) {
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `events/${id}`);
  }
}

export async function listMyEventRegistrations(userId: string): Promise<EventRegistration[]> {
  try {
    const q = query(
      collection(db, 'event_registrations'),
      where('userId', '==', userId),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as EventRegistration));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'event_registrations');
  }
}

export async function registerForEvent(params: {
  userId: string;
  userName: string;
  eventId: string;
  eventTitle: string;
}) {
  const regId = `${params.userId}_${params.eventId}`;
  try {
    await setDoc(doc(db, 'event_registrations', regId), {
      ...params,
      status: 'Registered',
      registeredAt: serverTimestamp(),
    });
    return regId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `event_registrations/${regId}`);
  }
}

export async function cancelEventRegistration(regId: string) {
  try {
    await updateDoc(doc(db, 'event_registrations', regId), {
      status: 'Cancelled',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `event_registrations/${regId}`);
  }
}

// --- Support Tickets ---
export async function listTickets(userId: string, role: UserRole): Promise<SupportTicket[]> {
  try {
    const q =
      role === 'ADMIN' || role === 'FACULTY'
        ? query(collection(db, 'support_tickets'), orderBy('updatedAt', 'desc'), limit(60))
        : query(collection(db, 'support_tickets'), where('userId', '==', userId), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as SupportTicket));
    return items.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'support_tickets');
  }
}

export async function createSupportTicket(params: {
  userId: string;
  studentName: string;
  department: string;
  subject: string;
  description: string;
  priority: SupportTicket['priority'];
  attachmentName?: string;
}) {
  const id = makeId('tkt');
  try {
    await setDoc(doc(db, 'support_tickets', id), {
      ...params,
      status: 'Submitted',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `support_tickets/${id}`);
  }
}

export async function updateSupportTicketStatus(params: {
  ticketId: string;
  status: SupportTicket['status'];
  assignedTo?: string;
}) {
  try {
    const payload: Record<string, unknown> = {
      status: params.status,
      updatedAt: serverTimestamp(),
    };
    if (params.assignedTo !== undefined) {
      payload.assignedTo = params.assignedTo;
    }
    await updateDoc(doc(db, 'support_tickets', params.ticketId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `support_tickets/${params.ticketId}`);
  }
}

export async function listTicketMessages(ticketId: string): Promise<TicketMessage[]> {
  try {
    const q = query(
      collection(db, 'support_tickets', ticketId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as TicketMessage));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `support_tickets/${ticketId}/messages`);
  }
}

export async function addTicketMessage(params: {
  ticketId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
}) {
  const msgId = makeId('tmsg');
  try {
    await setDoc(doc(db, 'support_tickets', params.ticketId, 'messages', msgId), {
      ...params,
      createdAt: serverTimestamp(),
    });
    return msgId;
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.CREATE,
      `support_tickets/${params.ticketId}/messages/${msgId}`,
    );
  }
}

// --- Academic Records & Resource Library ---
export async function listAcademicRecords(userId: string): Promise<AcademicRecord[]> {
  try {
    const q = query(collection(db, 'academics'), where('userId', '==', userId), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as AcademicRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'academics');
  }
}

export async function createAcademicRecord(data: Omit<AcademicRecord, 'id' | 'updatedAt'>) {
  const id = makeId('acad');
  try {
    await setDoc(doc(db, 'academics', id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `academics/${id}`);
  }
}

export async function listResources(): Promise<AcademicResource[]> {
  try {
    const q = query(collection(db, 'resources'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as AcademicResource));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'resources');
  }
}

export async function createResource(
  data: Omit<AcademicResource, 'id' | 'createdAt' | 'updatedAt'>,
) {
  const id = makeId('res');
  try {
    await setDoc(doc(db, 'resources', id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `resources/${id}`);
  }
}

export async function deleteResource(id: string) {
  try {
    await deleteDoc(doc(db, 'resources', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `resources/${id}`);
  }
}

// --- Knowledge Base (RAG) ---
export async function listKbDocuments(): Promise<KbDocument[]> {
  try {
    const q = query(collection(db, 'kb_documents'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as KbDocument));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'kb_documents');
  }
}

export async function listKbChunks(): Promise<KbChunk[]> {
  try {
    const q = query(collection(db, 'kb_chunks'), limit(300));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as KbChunk));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'kb_chunks');
  }
}

export async function saveKbDocumentWithChunks(params: {
  title: string;
  category: string;
  department?: string;
  fileName: string;
  fileType: string;
  uploadedBy: string;
  chunks: { chunkIndex: number; content: string; embedding: number[] }[];
}): Promise<string> {
  const docId = makeId('kbdoc');
  try {
    await setDoc(doc(db, 'kb_documents', docId), {
      title: params.title,
      category: params.category,
      department: params.department ?? 'General',
      fileName: params.fileName,
      fileType: params.fileType,
      chunkCount: params.chunks.length,
      uploadedBy: params.uploadedBy,
      createdAt: serverTimestamp(),
    });

    // Write chunks in batches of 400
    for (let i = 0; i < params.chunks.length; i += 400) {
      const batch = writeBatch(db);
      const slice = params.chunks.slice(i, i + 400);
      for (const ch of slice) {
        const chunkId = `${docId}_c${ch.chunkIndex}`;
        batch.set(doc(db, 'kb_chunks', chunkId), {
          docId,
          docTitle: params.title,
          category: params.category,
          chunkIndex: ch.chunkIndex,
          content: ch.content,
          embedding: ch.embedding,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `kb_documents/${docId}`);
  }
}

export async function deleteKbDocumentAndChunks(docId: string) {
  try {
    const q = query(collection(db, 'kb_chunks'), where('docId', '==', docId), limit(500));
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    for (const d of snap.docs) {
      batch.delete(d.ref);
    }
    batch.delete(doc(db, 'kb_documents', docId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `kb_documents/${docId}`);
  }
}

// --- Chat Sessions & Messages ---
export async function listChatSessions(userId: string): Promise<ChatSession[]> {
  try {
    const q = query(collection(db, 'chat_sessions'), where('userId', '==', userId), limit(40));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ChatSession));
    return items.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'chat_sessions');
  }
}

export async function createChatSession(userId: string, title = 'New Conversation'): Promise<string> {
  const id = makeId('chat');
  try {
    await setDoc(doc(db, 'chat_sessions', id), {
      userId,
      title: title.slice(0, 120),
      lastMessagePreview: '',
      messageCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `chat_sessions/${id}`);
  }
}

export async function updateChatSessionMeta(params: {
  sessionId: string;
  title?: string;
  lastMessagePreview: string;
  messageCount: number;
}) {
  try {
    const payload: Record<string, unknown> = {
      lastMessagePreview: params.lastMessagePreview.slice(0, 280),
      messageCount: params.messageCount,
      updatedAt: serverTimestamp(),
    };
    if (params.title) payload.title = params.title.slice(0, 120);
    await updateDoc(doc(db, 'chat_sessions', params.sessionId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chat_sessions/${params.sessionId}`);
  }
}

export async function deleteChatSession(sessionId: string) {
  try {
    const msgSnap = await getDocs(
      query(collection(db, 'chat_sessions', sessionId, 'messages'), limit(300)),
    );
    const batch = writeBatch(db);
    for (const d of msgSnap.docs) {
      batch.delete(d.ref);
    }
    batch.delete(doc(db, 'chat_sessions', sessionId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `chat_sessions/${sessionId}`);
  }
}

export async function clearChatMessages(sessionId: string) {
  try {
    const msgSnap = await getDocs(
      query(collection(db, 'chat_sessions', sessionId, 'messages'), limit(300)),
    );
    const batch = writeBatch(db);
    for (const d of msgSnap.docs) {
      batch.delete(d.ref);
    }
    batch.update(doc(db, 'chat_sessions', sessionId), {
      lastMessagePreview: '',
      messageCount: 0,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `chat_sessions/${sessionId}/messages`);
  }
}

export async function listChatMessages(sessionId: string): Promise<ChatMessage[]> {
  try {
    const q = query(
      collection(db, 'chat_sessions', sessionId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(150),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ChatMessage));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `chat_sessions/${sessionId}/messages`);
  }
}

export async function addChatMessage(
  params: Omit<ChatMessage, 'id' | 'createdAt'>,
): Promise<string> {
  const msgId = makeId('cmsg');
  try {
    await setDoc(doc(db, 'chat_sessions', params.sessionId, 'messages', msgId), {
      ...params,
      createdAt: serverTimestamp(),
    });
    return msgId;
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.CREATE,
      `chat_sessions/${params.sessionId}/messages/${msgId}`,
    );
  }
}

export async function setChatMessageFeedback(params: {
  sessionId: string;
  messageId: string;
  feedback: 'up' | 'down' | 'none';
}) {
  try {
    await updateDoc(doc(db, 'chat_sessions', params.sessionId, 'messages', params.messageId), {
      feedback: params.feedback,
    });
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.UPDATE,
      `chat_sessions/${params.sessionId}/messages/${params.messageId}`,
    );
  }
}

// --- Career Assessments & Recommendations ---
export async function listCareerAssessments(userId: string): Promise<CareerAssessment[]> {
  try {
    const q = query(collection(db, 'career_assessments'), where('userId', '==', userId), limit(20));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as CareerAssessment));
    return items.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'career_assessments');
  }
}

export async function saveCareerAssessment(
  assessment: Omit<CareerAssessment, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId || makeId('assess');
  try {
    if (existingId) {
      await updateDoc(doc(db, 'career_assessments', id), {
        ...assessment,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'career_assessments', id), {
        ...assessment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `career_assessments/${id}`);
  }
}

export async function listCareerRecommendations(userId: string): Promise<CareerRecommendation[]> {
  try {
    const q = query(
      collection(db, 'career_recommendations'),
      where('userId', '==', userId),
      limit(30),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as CareerRecommendation));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'career_recommendations');
  }
}

export async function saveCareerRecommendations(
  recs: Omit<CareerRecommendation, 'id' | 'createdAt' | 'updatedAt'>[],
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const rec of recs) {
      const id = makeId('crec');
      batch.set(doc(db, 'career_recommendations', id), {
        ...rec,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'career_recommendations');
  }
}

export async function updateCareerRecommendationProgress(params: {
  recId: string;
  saved?: boolean;
  roadmapPhases?: CareerRecommendation['roadmapPhases'];
}) {
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (params.saved !== undefined) payload.saved = params.saved;
    if (params.roadmapPhases !== undefined) payload.roadmapPhases = params.roadmapPhases;
    await updateDoc(doc(db, 'career_recommendations', params.recId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `career_recommendations/${params.recId}`);
  }
}

// --- Notifications ---
export async function listNotifications(userId: string): Promise<NotificationItem[]> {
  try {
    const q = query(collection(db, 'notifications'), where('userId', '==', userId), limit(30));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as NotificationItem));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'notifications');
  }
}

export async function createNotification(
  data: Omit<NotificationItem, 'id' | 'createdAt'>,
) {
  const id = makeId('notif');
  try {
    await setDoc(doc(db, 'notifications', id), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `notifications/${id}`);
  }
}

export async function markNotificationRead(notifId: string, read = true) {
  try {
    await updateDoc(doc(db, 'notifications', notifId), { read });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${notifId}`);
  }
}

// --- Admin Queries & Role Management ---
export async function listAllUsers(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), uid: d.id } as UserProfile));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function updateUserRole(params: {
  targetUid: string;
  newRole: UserRole;
  department?: string;
  grantedBy: string;
}) {
  try {
    await updateDoc(doc(db, 'users', params.targetUid), {
      role: params.newRole,
      updatedAt: serverTimestamp(),
    });
    if (params.newRole === 'ADMIN') {
      await setDoc(doc(db, 'admins', params.targetUid), {
        uid: params.targetUid,
        grantedBy: params.grantedBy,
        createdAt: serverTimestamp(),
      });
      await deleteDoc(doc(db, 'faculty', params.targetUid)).catch(() => {});
    } else if (params.newRole === 'FACULTY') {
      await setDoc(doc(db, 'faculty', params.targetUid), {
        uid: params.targetUid,
        department: params.department || 'Computer Science',
        title: 'Faculty Advisor',
        createdAt: serverTimestamp(),
      });
      await deleteDoc(doc(db, 'admins', params.targetUid)).catch(() => {});
    } else {
      await deleteDoc(doc(db, 'admins', params.targetUid)).catch(() => {});
      await deleteDoc(doc(db, 'faculty', params.targetUid)).catch(() => {});
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${params.targetUid}`);
  }
}

export async function listAdminAnalyticsData() {
  try {
    const [usersSnap, sessionsSnap, ticketsSnap, kbSnap, assessSnap, recsSnap, logsSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'users'), limit(150))),
        getDocs(query(collection(db, 'chat_sessions'), limit(150))),
        getDocs(query(collection(db, 'support_tickets'), limit(150))),
        getDocs(query(collection(db, 'kb_documents'), limit(100))),
        getDocs(query(collection(db, 'career_assessments'), limit(150))),
        getDocs(query(collection(db, 'career_recommendations'), limit(200))),
        getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(40))),
      ]);

    return {
      users: usersSnap.docs.map((d) => d.data() as UserProfile),
      sessions: sessionsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as ChatSession)),
      tickets: ticketsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SupportTicket)),
      kbDocs: kbSnap.docs.map((d) => ({ id: d.id, ...d.data() } as KbDocument)),
      assessments: assessSnap.docs.map((d) => ({ id: d.id, ...d.data() } as CareerAssessment)),
      recommendations: recsSnap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as CareerRecommendation),
      ),
      auditLogs: logsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as AuditLog)),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_analytics');
  }
}

// --- Explicit Sample Institutional Data Seeder (clearly labeled demo records) ---
export async function seedSampleCampusWorkspace(params: {
  uid: string;
  displayName: string;
  role: UserRole;
  department: string;
}): Promise<{ seededItems: number; kbWarning?: string }> {
  let seededItems = 0;
  let kbWarning: string | undefined;

  // 1. Seed user's own sample academic records if none exist
  const existingAcademics = await listAcademicRecords(params.uid);
  if (existingAcademics.length === 0) {
    const sampleCourses: Omit<AcademicRecord, 'id' | 'updatedAt'>[] = [
      {
        userId: params.uid,
        courseCode: 'CS301',
        courseTitle: 'Design & Analysis of Algorithms',
        semester: 'Semester 5 (Sample)',
        credits: 4,
        attendancePct: 88,
        internalMarks: '26 / 30',
        nextExamDate: '2026-12-18 · 09:30 AM',
        instructorName: 'Dr. Eleanor Brooks',
      },
      {
        userId: params.uid,
        courseCode: 'AI304',
        courseTitle: 'Machine Learning Foundations',
        semester: 'Semester 5 (Sample)',
        credits: 4,
        attendancePct: 92,
        internalMarks: '28 / 30',
        nextExamDate: '2026-12-21 · 09:30 AM',
        instructorName: 'Prof. Arvind Rao',
      },
      {
        userId: params.uid,
        courseCode: 'CS308',
        courseTitle: 'Database Management Systems',
        semester: 'Semester 5 (Sample)',
        credits: 3,
        attendancePct: 79,
        internalMarks: '23 / 30',
        nextExamDate: '2026-12-24 · 02:00 PM',
        instructorName: 'Dr. Meera Nair',
      },
    ];
    for (const rec of sampleCourses) {
      await createAcademicRecord(rec);
      seededItems++;
    }
  }

  // 2. If staff/admin, seed sample announcements, events, resources, and verified KB docs
  if (params.role === 'ADMIN' || params.role === 'FACULTY') {
    const existingAnn = await listAnnouncements();
    if (existingAnn.length === 0) {
      await createAnnouncement({
        title: 'Sample: End-Semester Examination Schedule & Hall Ticket Window',
        summary: 'Sample institutional notice covering hall ticket downloads and exam reporting guidelines.',
        content:
          'Students in B.Tech Semesters III, V, and VII may download verified hall tickets from the Examination Cell portal starting December 10, 2026. Minimum 75% aggregate attendance is required per academic regulation R22 unless medical condonation has been approved by the Academic Office.',
        category: 'Examinations',
        targetAudience: 'All Undergraduate Students',
        pinned: true,
        authorId: params.uid,
        authorName: params.displayName,
      });
      await createAnnouncement({
        title: 'Sample: Spring 2027 Merit & Need-Based Scholarship Applications Open',
        summary: 'Sample scholarship notice detailing eligibility and document submission timelines.',
        content:
          'Applications for the Dean’s Merit Scholarship and Institutional Tuition Grant are open until January 15, 2027. Submit verified CGPA transcripts and income certificates through the Scholarship Desk or raise a CampusIQ Support Ticket under Financial Aid.',
        category: 'Scholarships',
        targetAudience: 'All Departments',
        pinned: false,
        authorId: params.uid,
        authorName: params.displayName,
      });
      seededItems += 2;
    }

    const existingEvents = await listEvents();
    if (existingEvents.length === 0) {
      await createEvent({
        title: 'Sample: CampusIQ AI & RAG Engineering Hackathon 2026',
        description:
          'A 24-hour applied AI buildathon focused on student productivity, semantic search, and accessible EdTech tools. Open to all undergraduate teams of 2–4 members.',
        category: 'Hackathon',
        organizer: 'Innovation & AI Cell',
        location: 'Main Auditorium & Innovation Lab B',
        eventDate: '2026-12-19 · 09:00 AM',
        deadline: '2026-12-15',
        capacity: 180,
        createdBy: params.uid,
      });
      await createEvent({
        title: 'Sample: Cloud & Full-Stack Internship Readiness Workshop',
        description:
          'Hands-on technical resume clinic, mock system design walkthroughs, and internship preparation with Training & Placement advisors.',
        category: 'Placement Drive',
        organizer: 'Training & Placement Cell',
        location: 'Seminar Hall 204',
        eventDate: '2026-12-14 · 02:30 PM',
        deadline: '2026-12-12',
        capacity: 120,
        createdBy: params.uid,
      });
      seededItems += 2;
    }

    const existingRes = await listResources();
    if (existingRes.length === 0) {
      await createResource({
        title: 'Sample: CS301 Dynamic Programming & Graph Algorithms Notes',
        description: 'Comprehensive lecture notes covering Bellman-Ford, Dijkstra, DP state transitions, and complexity proofs.',
        subjectCode: 'CS301',
        department: params.department || 'Computer Science',
        semester: 'Semester 5',
        category: 'Notes',
        fileName: 'cs301_algorithms_notes_sample.txt',
        contentSummary:
          'Topics: Asymptotic notation, Divide and Conquer, Greedy scheduling, Dynamic Programming (LCS, Knapsack, Matrix Chain), Shortest Paths, and NP-Completeness reductions.',
        uploadedBy: params.uid,
      });
      await createResource({
        title: 'Sample: AI304 Machine Learning Previous Question Paper (2025)',
        description: 'Official sample end-semester examination paper with rubric distribution.',
        subjectCode: 'AI304',
        department: 'AI & Data Science',
        semester: 'Semester 5',
        category: 'Question Paper',
        fileName: 'ai304_2025_sample_paper.txt',
        contentSummary:
          'Section A: Bias-variance tradeoff, regularization (L1/L2), gradient descent convergence. Section B: Decision trees, SVM margins, k-means initialization, and ROC-AUC evaluation.',
        uploadedBy: params.uid,
      });
      seededItems += 2;
    }

    if (params.role === 'ADMIN') {
      try {
        const existingKb = await listKbDocuments();
        if (existingKb.length === 0) {
          const sampleHandbookText = `OFFICIAL SAMPLE ACADEMIC & STUDENT HANDBOOK (DEMO KNOWLEDGE BASE)

1. Attendance Requirements:
Students must maintain a minimum of 75% attendance in each registered theory and laboratory course to be eligible for end-semester examinations. Students with attendance between 65% and 74% due to documented medical emergencies may apply for condonation through the Academic Office with valid hospital documentation at least 10 working days before examinations begin.

2. Examination & Internal Assessment Policy:
Internal assessments carry 30 marks (two mid-term examinations averaged plus assignment/lab continuous evaluation) and end-semester examinations carry 70 marks. Minimum passing grade requires 40% in the end-semester exam and 40% aggregate. Revaluation requests must be submitted within 7 days of result publication via the Examination Cell.

3. Internship & Placement Process:
The Training & Placement (T&P) Cell coordinates campus internships (6th/7th semester) and full-time placement drives (7th/8th semester). Eligible students must complete their placement registration, verify academic transcripts, and have zero active disciplinary holds. Students may convert approved 6-month industry internships into final-semester project credits with Faculty Advisor sign-off.

4. Scholarships & Financial Aid:
Available scholarships include: (a) Dean's Academic Merit Award for top 5% CGPA holders in each department, (b) Institutional Need-Based Tuition Grant, and (c) State/National Post-Matric Scholarship verification through the Scholarship Desk.

5. Library, Hostel & Campus Support Services:
The Central Library is open 8:00 AM to 9:00 PM on weekdays and 9:00 AM to 5:00 PM on Saturdays. Students may borrow up to 5 textbooks for 14 days. Bonafide certificates, transfer certificates, and hostel maintenance requests can be submitted through the CampusIQ Support Tickets desk.`;

          const ingested = await ingestDocumentApi({
            rawText: sampleHandbookText,
            fileName: 'sample_campus_handbook_2026.txt',
          });

          await saveKbDocumentWithChunks({
            title: 'Sample Campus Academic & Student Handbook (2026)',
            category: 'Academic Regulations',
            department: 'Administration',
            fileName: ingested.fileName,
            fileType: 'TXT',
            uploadedBy: params.uid,
            chunks: ingested.chunks,
          });
          seededItems++;
        }
      } catch (kbErr) {
        kbWarning =
          kbErr instanceof Error
            ? kbErr.message
            : 'Sample Knowledge Base embedding could not complete; you can index documents later in the Admin Console.';
      }
    }
  }

  // Seed initial welcome notification if none exist
  const notifs = await listNotifications(params.uid);
  if (notifs.length === 0) {
    await createNotification({
      userId: params.uid,
      title: 'CampusIQ Workspace Initialized',
      body: 'Sample academic records and campus modules are ready. Explore the AI Assistant or start your Career Assessment.',
      category: 'Academic',
      link: '/chat',
      read: false,
    });
    seededItems++;
  }

  // Verify single read doc exists check (clean no-op if already initialized)
  await getDoc(doc(db, 'users', params.uid));

  return { seededItems, kbWarning };
}
