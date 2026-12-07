import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen, LifeBuoy, Megaphone, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { listAnnouncements, listResources, listTickets } from '../services/firestoreData';
import { CardGridSkeleton } from '../components/LoadingSkeleton';
import type { AcademicResource, Announcement, SupportTicket } from '../types/campusiq';

export function FacultyDashboardPage() {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [resources, setResources] = useState<AcademicResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseUser || !profile) return;
    setLoading(true);
    Promise.all([
      listTickets(firebaseUser.uid, profile.role),
      listAnnouncements(),
      listResources(),
    ])
      .then(([tData, aData, rData]) => {
        setTickets(tData);
        setAnnouncements(aData);
        setResources(rData);
      })
      .catch((err) => {
        notify(
          'Faculty workspace error',
          err instanceof Error ? err.message : 'Unable to load faculty data.',
          'error',
        );
      })
      .finally(() => setLoading(false));
  }, [firebaseUser, profile]);

  if (loading) {
    return <CardGridSkeleton count={3} />;
  }

  const pendingTickets = tickets.filter(
    (t) => t.status === 'Submitted' || t.status === 'Under Review' || t.status === 'In Progress',
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#22D3EE] font-medium">
            <UserCheck className="w-4 h-4" />
            <span>Faculty &amp; Advisor Desk · {profile?.department || 'Academic Department'}</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mt-1">
            Student Assistance &amp; Academic Operations
          </h2>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/announcements"
            className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium whitespace-nowrap"
          >
            Publish Notice
          </Link>
          <Link
            to="/resources"
            className="px-4 py-2 rounded-lg bg-[#16213A] border border-slate-400/20 text-[#F8FAFC] text-xs font-medium whitespace-nowrap"
          >
            Upload Study Material
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5">
          <p className="text-xs text-[#94A3B8]">Pending Student Queries</p>
          <p className="font-mono text-2xl font-semibold text-amber-400 mt-2 tabular-nums">
            {pendingTickets.length}
          </p>
        </div>
        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5">
          <p className="text-xs text-[#94A3B8]">Published Announcements</p>
          <p className="font-mono text-2xl font-semibold text-[#C4B5FD] mt-2 tabular-nums">
            {announcements.length}
          </p>
        </div>
        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5">
          <p className="text-xs text-[#94A3B8]">Academic Resources</p>
          <p className="font-mono text-2xl font-semibold text-[#22D3EE] mt-2 tabular-nums">
            {resources.length}
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-[#C4B5FD]" />
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              Active Student Support Queue
            </h3>
          </div>
          <Link
            to="/tickets"
            className="text-xs text-[#C4B5FD] hover:text-[#F8FAFC] inline-flex items-center gap-1"
          >
            Manage all tickets <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingTickets.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">No pending student queries right now.</p>
        ) : (
          <div className="divide-y divide-slate-400/10">
            {pendingTickets.slice(0, 8).map((tkt) => (
              <Link
                key={tkt.id}
                to="/tickets"
                className="py-3 flex items-center justify-between gap-4 hover:bg-[#16213A]/50 -mx-2 px-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F8FAFC] truncate">{tkt.subject}</p>
                  <p className="text-xs text-[#94A3B8]">
                    {tkt.studentName} · {tkt.department} · Priority: {tkt.priority}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#22D3EE] shrink-0">{tkt.status}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
