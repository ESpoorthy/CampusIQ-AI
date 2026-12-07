import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  FileText,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { ingestDocumentApi } from '../services/api';
import {
  deleteKbDocumentAndChunks,
  listAdminAnalyticsData,
  listAllUsers,
  logAuditEvent,
  saveKbDocumentWithChunks,
  updateUserRole,
} from '../services/firestoreData';
import { CardGridSkeleton } from '../components/LoadingSkeleton';
import type { AuditLog, KbDocument, SupportTicket, UserProfile, UserRole } from '../types/campusiq';

export function AdminDashboardPage() {
  const { firebaseUser, profile } = useAuth();
  const { theme } = useTheme();
  const { notify } = useToast();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [kbDocs, setKbDocs] = useState<KbDocument[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [totalChats, setTotalChats] = useState(0);
  const [totalAssessments, setTotalAssessments] = useState(0);
  const [careerTrends, setCareerTrends] = useState<{ name: string; count: number }[]>([]);

  // KB Upload state
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Academic Regulations');
  const [docDepartment, setDocDepartment] = useState('Administration');
  const [rawText, setRawText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadAdmin = async () => {
    setLoading(true);
    try {
      const [analytics, allUsers] = await Promise.all([
        listAdminAnalyticsData(),
        listAllUsers(),
      ]);
      setUsers(allUsers);
      setKbDocs(analytics.kbDocs);
      setTickets(analytics.tickets);
      setAuditLogs(analytics.auditLogs);
      setTotalChats(analytics.sessions.length);
      setTotalAssessments(analytics.assessments.filter((a) => a.status === 'completed').length);

      const careerCounts = new Map<string, number>();
      for (const rec of analytics.recommendations) {
        careerCounts.set(rec.careerTitle, (careerCounts.get(rec.careerTitle) ?? 0) + 1);
      }
      const sortedCareers = Array.from(careerCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);
      setCareerTrends(sortedCareers);
    } catch (err) {
      notify(
        'Admin console error',
        err instanceof Error ? err.message : 'Unable to fetch administrative telemetry.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmin();
  }, []);

  const ticketChartData = useMemo(() => {
    const statuses = ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Closed'] as const;
    return statuses.map((st) => ({
      status: st,
      count: tickets.filter((t) => t.status === st).length,
    }));
  }, [tickets]);

  const handleIngestDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) return;
    if (!selectedFile && !rawText.trim()) {
      notify('Document required', 'Select a PDF/DOCX/TXT file or paste official text.', 'error');
      return;
    }

    setUploading(true);
    try {
      const ingested = await ingestDocumentApi({
        file: selectedFile ?? undefined,
        rawText: rawText.trim() || undefined,
        fileName: selectedFile?.name || `${docTitle.trim().toLowerCase().replace(/\s+/g, '_')}.txt`,
      });

      const docId = await saveKbDocumentWithChunks({
        title: docTitle.trim(),
        category: docCategory,
        department: docDepartment,
        fileName: ingested.fileName,
        fileType: selectedFile ? selectedFile.name.split('.').pop()?.toUpperCase() || 'DOC' : 'TXT',
        uploadedBy: firebaseUser.uid,
        chunks: ingested.chunks,
      });

      await logAuditEvent({
        actorId: firebaseUser.uid,
        actorRole: profile.role,
        action: 'UPLOAD_KB_DOCUMENT',
        targetType: 'kb_document',
        targetId: docId,
        summary: `Ingested "${docTitle.trim()}" (${ingested.chunkCount} chunks, ${ingested.flaggedPatterns} injection flags filtered)`,
      });

      notify(
        'Knowledge base updated',
        `Indexed ${ingested.chunkCount} semantic chunks for the AI Chatbot.`,
        'success',
      );
      setDocTitle('');
      setRawText('');
      setSelectedFile(null);
      await loadAdmin();
    } catch (err) {
      notify(
        'Ingestion failed',
        err instanceof Error ? err.message : 'Could not process document.',
        'error',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteKb = async (docItem: KbDocument) => {
    if (!firebaseUser || !profile) return;
    try {
      await deleteKbDocumentAndChunks(docItem.id);
      await logAuditEvent({
        actorId: firebaseUser.uid,
        actorRole: profile.role,
        action: 'DELETE_KB_DOCUMENT',
        targetType: 'kb_document',
        targetId: docItem.id,
        summary: `Removed KB document "${docItem.title}"`,
      });
      setKbDocs((prev) => prev.filter((d) => d.id !== docItem.id));
      notify('Document removed', undefined, 'info');
    } catch (err) {
      notify(
        'Delete failed',
        err instanceof Error ? err.message : 'Unable to delete document.',
        'error',
      );
    }
  };

  const handleRoleUpdate = async (targetUser: UserProfile, newRole: UserRole) => {
    if (!firebaseUser || !profile) return;
    if (targetUser.uid === firebaseUser.uid && newRole !== 'ADMIN') {
      notify('Action blocked', 'You cannot remove your own Admin role.', 'error');
      return;
    }
    try {
      await updateUserRole({
        targetUid: targetUser.uid,
        newRole,
        department: targetUser.department,
        grantedBy: firebaseUser.uid,
      });
      await logAuditEvent({
        actorId: firebaseUser.uid,
        actorRole: profile.role,
        action: 'UPDATE_USER_ROLE',
        targetType: 'user',
        targetId: targetUser.uid,
        summary: `Changed ${targetUser.displayName}'s role to ${newRole}`,
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === targetUser.uid ? { ...u, role: newRole } : u)),
      );
      notify('Role updated', `${targetUser.displayName} is now ${newRole}.`, 'success');
    } catch (err) {
      notify(
        'Role update failed',
        err instanceof Error ? err.message : 'Unable to update user role.',
        'error',
      );
    }
  };

  if (loading) {
    return <CardGridSkeleton count={4} />;
  }

  const studentsCount = users.filter((u) => u.role === 'STUDENT').length;
  const facultyCount = users.filter((u) => u.role === 'FACULTY').length;
  const pendingTickets = tickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed',
  ).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#22D3EE] font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>Administrative Governance Console</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mt-1">
            Campus Operations, Knowledge Base &amp; Analytics
          </h2>
        </div>
        <a
          href="/api/docs/openapi.json"
          target="_blank"
          rel="noreferrer"
          className="px-3.5 py-2 rounded-lg bg-[#111A2E] hover:bg-[#16213A] border border-slate-400/20 text-xs font-medium text-[#C4B5FD] self-start"
        >
          OpenAPI Spec (JSON)
        </a>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { label: 'Students', val: studentsCount, color: 'text-[#F8FAFC]' },
          { label: 'Faculty', val: facultyCount, color: 'text-[#22D3EE]' },
          { label: 'AI Conversations', val: totalChats, color: 'text-[#C4B5FD]' },
          { label: 'Pending Tickets', val: pendingTickets, color: 'text-amber-400' },
          { label: 'KB Documents', val: kbDocs.length, color: 'text-[#22C55E]' },
          { label: 'Assessments Done', val: totalAssessments, color: 'text-[#F8FAFC]' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-4"
          >
            <p className="text-xs text-[#94A3B8]">{kpi.label}</p>
            <p className={`font-mono text-2xl font-semibold mt-1.5 tabular-nums ${kpi.color}`}>
              {kpi.val}
            </p>
          </div>
        ))}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6">
          <h3 className="font-display text-base font-semibold text-[#F8FAFC] mb-4">
            Support Ticket Queue Breakdown
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="status" stroke="#94A3B8" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#0B1020' : '#FFFFFF',
                    borderColor:
                      theme === 'dark' ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.15)',
                    color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#22D3EE" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6">
          <h3 className="font-display text-base font-semibold text-[#F8FAFC] mb-4">
            Aggregate Career Recommendation Trends
          </h3>
          {careerTrends.length === 0 ? (
            <p className="text-sm text-[#94A3B8] py-16 text-center">
              Career trends appear once students complete assessments.
            </p>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={careerTrends} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis type="number" allowDecimals={false} stroke="#94A3B8" fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={130}
                    stroke="#94A3B8"
                    fontSize={11}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#0B1020' : '#FFFFFF',
                      borderColor:
                        theme === 'dark' ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.15)',
                      color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* RAG Knowledge Base Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleIngestDocument}
          className="lg:col-span-5 rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#C4B5FD]" />
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              Ingest Official Knowledge Document
            </h3>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Upload PDF, DOCX, TXT, MD, or CSV files. Documents are sanitized against prompt
            injection, chunked, and embedded with Gemini for grounded RAG retrieval.
          </p>

          <input
            type="text"
            required
            placeholder="Document Title (e.g. R22 Academic Regulations)"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className="px-3 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-xs text-[#F8FAFC]"
            >
              <option value="Academic Regulations">Academic Regulations</option>
              <option value="Examinations">Examinations</option>
              <option value="Placements & Internships">Placements &amp; Internships</option>
              <option value="Scholarships & Fees">Scholarships &amp; Fees</option>
              <option value="Campus Services">Campus Services</option>
            </select>
            <input
              type="text"
              placeholder="Department"
              value={docDepartment}
              onChange={(e) => setDocDepartment(e.target.value)}
              className="px-3 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-xs text-[#F8FAFC]"
            />
          </div>

          <label className="block p-4 rounded-xl bg-[#0B1020] border border-dashed border-slate-400/30 text-center cursor-pointer hover:border-[#8B5CF6] transition-colors">
            <span className="text-xs text-[#C4B5FD] block">
              {selectedFile ? selectedFile.name : 'Choose PDF, DOCX, TXT, or MD file (max 8MB)'}
            </span>
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md,.csv,.json"
              className="hidden"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            />
          </label>

          <textarea
            rows={4}
            placeholder="Or paste official policy / schedule text directly..."
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-xs text-[#F8FAFC]"
          />

          <button
            type="submit"
            disabled={uploading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {uploading ? 'Chunking & Embedding...' : 'Index into Knowledge Base'}
          </button>
        </form>

        <div className="lg:col-span-7 rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#22D3EE]" />
              <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                Indexed Knowledge Documents
              </h3>
            </div>
            <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
              {kbDocs.length} documents
            </span>
          </div>

          {kbDocs.length === 0 ? (
            <p className="text-sm text-[#94A3B8] py-8 text-center">
              No knowledge documents indexed yet. Upload one on the left to ground the AI Chatbot.
            </p>
          ) : (
            <div className="divide-y divide-slate-400/10">
              {kbDocs.map((d) => (
                <div key={d.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8FAFC] truncate">{d.title}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      {d.category} · {d.fileType} ·{' '}
                      <span className="font-mono text-[#22D3EE] tabular-nums">
                        {d.chunkCount} chunks
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteKb(d)}
                    className="p-2 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-[#16213A]"
                    aria-label="Delete knowledge document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* User & Role Management */}
      <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#C4B5FD]" />
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
            User &amp; Role Management
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-400/15 text-xs text-[#94A3B8]">
                <th className="py-2.5 pr-4 font-medium">Name</th>
                <th className="py-2.5 px-4 font-medium">Department</th>
                <th className="py-2.5 px-4 font-medium">Degree</th>
                <th className="py-2.5 pl-4 font-medium text-right">Assigned Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {users.map((u) => (
                <tr key={u.uid} className="h-12">
                  <td className="py-2 pr-4 font-medium text-[#F8FAFC]">{u.displayName}</td>
                  <td className="py-2 px-4 text-xs text-[#94A3B8]">{u.department || 'General'}</td>
                  <td className="py-2 px-4 text-xs text-[#94A3B8]">
                    {u.degree || '—'} · Yr {u.yearOfStudy || 1}
                  </td>
                  <td className="py-2 pl-4 text-right">
                    <select
                      aria-label={`Role for ${u.displayName}`}
                      value={u.role}
                      onChange={(e) => handleRoleUpdate(u, e.target.value as UserRole)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-xs text-[#F8FAFC]"
                    >
                      <option value="STUDENT">STUDENT</option>
                      <option value="FACULTY">FACULTY</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Immutable Audit Logs */}
      <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
          Recent Governance Audit Trail
        </h3>
        {auditLogs.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">No audit events recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-400/10 text-xs">
            {auditLogs.slice(0, 12).map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#F8FAFC]">{log.summary}</span>
                <span className="font-mono text-[#94A3B8] shrink-0">
                  {log.actorRole} · {log.action}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
