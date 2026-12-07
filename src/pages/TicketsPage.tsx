import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LifeBuoy,
  Paperclip,
  Plus,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  addTicketMessage,
  createNotification,
  createSupportTicket,
  listTicketMessages,
  listTickets,
  logAuditEvent,
  updateSupportTicketStatus,
} from '../services/firestoreData';
import { EmptyState, TableSkeleton } from '../components/LoadingSkeleton';
import type {
  SupportTicket,
  TicketMessage,
  TicketPriority,
  TicketStatus,
} from '../types/campusiq';

const STATUS_FILTERS: Array<'All' | TicketStatus> = [
  'All',
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Closed',
];

const DEPARTMENTS = [
  'Academic Office',
  'Examination Cell',
  'Training & Placement Cell',
  'Scholarship & Financial Aid',
  'Hostel & Transport',
  'Library Services',
  'IT & Portal Support',
];

export function TicketsPage() {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | TicketStatus>('All');

  // New ticket form
  const [showCreate, setShowCreate] = useState(false);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('Normal');
  const [attachmentName, setAttachmentName] = useState('');
  const [creating, setCreating] = useState(false);

  // Reply composer
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const isStaff = profile?.role === 'ADMIN' || profile?.role === 'FACULTY';

  const loadTickets = async () => {
    if (!firebaseUser || !profile) return;
    setLoading(true);
    try {
      const data = await listTickets(firebaseUser.uid, profile.role);
      setTickets(data);
      if (selectedTicket) {
        const refreshed = data.find((t) => t.id === selectedTicket.id) ?? null;
        setSelectedTicket(refreshed);
      } else if (data.length > 0) {
        setSelectedTicket(data[0]);
      }
    } catch (err) {
      notify(
        'Tickets failed to load',
        err instanceof Error ? err.message : 'Unable to retrieve support tickets.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [firebaseUser, profile]);

  useEffect(() => {
    if (!selectedTicket) {
      setMessages([]);
      return;
    }
    listTicketMessages(selectedTicket.id)
      .then(setMessages)
      .catch((err) => console.warn('Could not load ticket thread:', err));
  }, [selectedTicket?.id]);

  const filteredTickets = useMemo(() => {
    if (statusFilter === 'All') return tickets;
    return tickets.filter((t) => t.status === statusFilter);
  }, [tickets, statusFilter]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) return;
    setCreating(true);
    try {
      const ticketId = await createSupportTicket({
        userId: firebaseUser.uid,
        studentName: profile.displayName,
        department,
        subject: subject.trim(),
        description: description.trim(),
        priority,
        attachmentName: attachmentName.trim() || undefined,
      });

      await addTicketMessage({
        ticketId,
        senderId: firebaseUser.uid,
        senderName: profile.displayName,
        senderRole: profile.role,
        body: description.trim(),
      });

      notify('Ticket submitted', `Request routed to ${department}.`, 'success');
      setShowCreate(false);
      setSubject('');
      setDescription('');
      setAttachmentName('');
      await loadTickets();
    } catch (err) {
      notify(
        'Submission failed',
        err instanceof Error ? err.message : 'Could not submit ticket.',
        'error',
      );
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (!selectedTicket || !firebaseUser || !profile) return;
    try {
      await updateSupportTicketStatus({
        ticketId: selectedTicket.id,
        status: newStatus,
        assignedTo: isStaff ? profile.displayName : undefined,
      });

      if (selectedTicket.userId !== firebaseUser.uid) {
        await createNotification({
          userId: selectedTicket.userId,
          title: `Ticket Updated: ${selectedTicket.subject}`,
          body: `Status changed to ${newStatus} by ${profile.displayName}.`,
          category: 'Ticket',
          link: '/tickets',
          read: false,
        });
      }

      await logAuditEvent({
        actorId: firebaseUser.uid,
        actorRole: profile.role,
        action: 'UPDATE_TICKET_STATUS',
        targetType: 'support_ticket',
        targetId: selectedTicket.id,
        summary: `Updated ticket status to ${newStatus}`,
      });

      notify('Status updated', `Ticket marked as ${newStatus}.`, 'success');
      await loadTickets();
    } catch (err) {
      notify(
        'Status update failed',
        err instanceof Error ? err.message : 'Permission or network error.',
        'error',
      );
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !firebaseUser || !profile || !replyBody.trim()) return;
    setSendingReply(true);
    try {
      await addTicketMessage({
        ticketId: selectedTicket.id,
        senderId: firebaseUser.uid,
        senderName: profile.displayName,
        senderRole: profile.role,
        body: replyBody.trim(),
      });
      if (isStaff && selectedTicket.userId !== firebaseUser.uid) {
        await createNotification({
          userId: selectedTicket.userId,
          title: `New Reply on Ticket: ${selectedTicket.subject}`,
          body: replyBody.trim().slice(0, 140),
          category: 'Ticket',
          link: '/tickets',
          read: false,
        });
      }
      setReplyBody('');
      const updated = await listTicketMessages(selectedTicket.id);
      setMessages(updated);
    } catch (err) {
      notify(
        'Reply failed',
        err instanceof Error ? err.message : 'Could not post message.',
        'error',
      );
    } finally {
      setSendingReply(false);
    }
  };

  const renderStatusLabel = (status: TicketStatus) => {
    if (status === 'Resolved' || status === 'Closed') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#22C55E]">
          <CheckCircle2 className="w-3.5 h-3.5" /> {status}
        </span>
      );
    }
    if (status === 'In Progress' || status === 'Under Review') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#22D3EE]">
          <Clock className="w-3.5 h-3.5" /> {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
        <ShieldAlert className="w-3.5 h-3.5" /> {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Student Support Desk
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Raise department-routed queries, attach supporting file references, and track live
            resolutions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((p) => !p)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          Raise Support Ticket
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreateTicket}
          className="rounded-xl bg-[#111A2E] border border-slate-400/20 p-6 space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
            New Support Request
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            >
              <option value="Low">Low Priority</option>
              <option value="Normal">Normal Priority</option>
              <option value="High">High Priority</option>
              <option value="Urgent">Urgent</option>
            </select>
            <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-xs text-[#94A3B8] cursor-pointer truncate">
              <Paperclip className="w-4 h-4 shrink-0 text-[#C4B5FD]" />
              <span className="truncate">
                {attachmentName || 'Attach supporting document'}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setAttachmentName(file.name);
                }}
              />
            </label>
          </div>
          <input
            type="text"
            required
            placeholder="Subject (e.g. Request for Bonafide Certificate)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
          />
          <textarea
            rows={4}
            required
            placeholder="Describe your issue or administrative request clearly..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium"
            >
              {creating ? 'Submitting...' : 'Submit Ticket'}
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#94A3B8]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Status Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#111A2E] border border-slate-400/15 w-fit">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === st ? 'bg-[#8B5CF6] text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : filteredTickets.length === 0 ? (
        <EmptyState
          icon={LifeBuoy}
          title="No support tickets in this view"
          description="Raise a support ticket to reach Academic, Exam, Placement, or Financial Aid teams."
          actionLabel="Raise Support Ticket"
          onAction={() => setShowCreate(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Ticket List */}
          <div className="lg:col-span-5 space-y-3">
            {filteredTickets.map((tkt) => {
              const active = selectedTicket?.id === tkt.id;
              return (
                <button
                  key={tkt.id}
                  type="button"
                  onClick={() => setSelectedTicket(tkt)}
                  className={`w-full text-left rounded-xl bg-[#111A2E] border p-4 transition-colors ${
                    active
                      ? 'border-[#8B5CF6]'
                      : 'border-slate-400/15 hover:border-slate-400/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs text-[#94A3B8] truncate">
                      {tkt.department} · {tkt.priority}
                    </span>
                    {renderStatusLabel(tkt.status)}
                  </div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">{tkt.subject}</p>
                  <p className="text-xs text-[#94A3B8] mt-1">Submitted by {tkt.studentName}</p>
                </button>
              );
            })}
          </div>

          {/* Ticket Detail & Conversation */}
          <div className="lg:col-span-7">
            {selectedTicket ? (
              <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 flex flex-col overflow-hidden">
                <div className="p-5 border-b border-slate-400/15 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#22D3EE]">
                        {selectedTicket.department} · Priority: {selectedTicket.priority}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#F8FAFC] mt-0.5">
                        {selectedTicket.subject}
                      </h3>
                    </div>
                    {renderStatusLabel(selectedTicket.status)}
                  </div>

                  {selectedTicket.attachmentName && (
                    <p className="text-xs text-[#C4B5FD] inline-flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5" />
                      Attachment: {selectedTicket.attachmentName}
                    </p>
                  )}

                  {/* Role-appropriate status controls */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {isStaff && (
                      <>
                        {(
                          ['Under Review', 'In Progress', 'Resolved', 'Closed'] as TicketStatus[]
                        ).map((nextSt) => (
                          <button
                            key={nextSt}
                            type="button"
                            disabled={selectedTicket.status === nextSt}
                            onClick={() => handleStatusChange(nextSt)}
                            className="px-3 py-1.5 rounded-lg bg-[#0B1020] hover:bg-[#16213A] disabled:opacity-40 border border-slate-400/20 text-xs text-[#F8FAFC]"
                          >
                            Mark {nextSt}
                          </button>
                        ))}
                      </>
                    )}

                    {!isStaff &&
                      selectedTicket.status !== 'Closed' &&
                      selectedTicket.userId === firebaseUser?.uid && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange('Closed')}
                          className="px-3 py-1.5 rounded-lg bg-[#0B1020] hover:bg-[#16213A] border border-slate-400/20 text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
                        >
                          Close Ticket
                        </button>
                      )}
                  </div>
                </div>

                <div className="p-5 space-y-3 max-h-[360px] overflow-y-auto">
                  {messages.length === 0 ? (
                    <p className="text-sm text-[#94A3B8]">{selectedTicket.description}</p>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3.5 rounded-xl border ${
                          m.senderRole === 'STUDENT'
                            ? 'bg-[#0B1020] border-slate-400/15'
                            : 'bg-[#16213A] border-[#8B5CF6]/30'
                        }`}
                      >
                        <p className="text-xs text-[#94A3B8] mb-1">
                          <strong className="text-[#F8FAFC]">{m.senderName}</strong> ·{' '}
                          {m.senderRole}
                        </p>
                        <p className="text-sm text-[#F8FAFC] whitespace-pre-wrap">{m.body}</p>
                      </div>
                    ))
                  )}
                </div>

                {selectedTicket.status !== 'Closed' && (
                  <form
                    onSubmit={handleSendReply}
                    className="p-4 border-t border-slate-400/15 flex items-center gap-3 bg-[#0B1020]/50"
                  >
                    <input
                      type="text"
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Write a reply on this ticket..."
                      className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
                    />
                    <button
                      type="submit"
                      disabled={sendingReply || !replyBody.trim()}
                      className="px-4 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-50 text-white text-sm font-medium inline-flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      Reply
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-8 text-center text-sm text-[#94A3B8]">
                Select a ticket to inspect its status timeline and messages.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
