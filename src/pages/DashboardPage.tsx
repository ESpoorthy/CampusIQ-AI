import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Database,
  LifeBuoy,
  Megaphone,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  listAcademicRecords,
  listAnnouncements,
  listCareerRecommendations,
  listChatSessions,
  listEvents,
  listMyEventRegistrations,
  listTickets,
  seedSampleCampusWorkspace,
} from '../services/firestoreData';
import { CardGridSkeleton, EmptyState } from '../components/LoadingSkeleton';
import type {
  AcademicRecord,
  Announcement,
  CampusEvent,
  CareerRecommendation,
  ChatSession,
  SupportTicket,
} from '../types/campusiq';

export function DashboardPage() {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [academics, setAcademics] = useState<AcademicRecord[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [registrationsCount, setRegistrationsCount] = useState(0);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);

  const loadDashboard = async () => {
    if (!firebaseUser || !profile) return;
    setLoading(true);
    try {
      const [acadData, annData, evtData, regData, tktData, chatData, recData] = await Promise.all([
        listAcademicRecords(firebaseUser.uid),
        listAnnouncements(),
        listEvents(),
        listMyEventRegistrations(firebaseUser.uid),
        listTickets(firebaseUser.uid, profile.role),
        listChatSessions(firebaseUser.uid),
        listCareerRecommendations(firebaseUser.uid),
      ]);
      setAcademics(acadData);
      setAnnouncements(annData.slice(0, 4));
      setEvents(evtData.slice(0, 4));
      setRegistrationsCount(regData.filter((r) => r.status === 'Registered').length);
      setTickets(tktData);
      setSessions(chatData.slice(0, 4));
      setRecommendations(recData);
    } catch (err) {
      notify(
        'Failed to load overview',
        err instanceof Error ? err.message : 'Unable to fetch workspace data.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [firebaseUser, profile]);

  const handleSeedDemo = async () => {
    if (!firebaseUser || !profile) return;
    setSeeding(true);
    try {
      const { seededItems } = await seedSampleCampusWorkspace({
        uid: firebaseUser.uid,
        displayName: profile.displayName,
        role: profile.role,
        department: profile.department || 'Computer Science',
      });
      notify(
        'Sample data ready',
        seededItems > 0
          ? `Added ${seededItems} clearly labeled sample campus records.`
          : 'Sample records are already present in your workspace.',
        'success',
      );
      await loadDashboard();
    } catch (err) {
      notify(
        'Could not seed sample data',
        err instanceof Error ? err.message : 'Check permissions and try again.',
        'error',
      );
    } finally {
      setSeeding(false);
    }
  };

  const avgAttendance = academics.length
    ? Math.round(academics.reduce((sum, c) => sum + c.attendancePct, 0) / academics.length)
    : null;

  const openTicketsCount = tickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed',
  ).length;

  const topRec = recommendations[0];
  const roadmapTotals = topRec
    ? topRec.roadmapPhases.reduce(
        (acc, ph) => {
          acc.total += ph.items.length;
          acc.done += ph.items.filter((i) => i.completed).length;
          return acc;
        },
        { total: 0, done: 0 },
      )
    : { total: 0, done: 0 };
  const roadmapPct =
    roadmapTotals.total > 0 ? Math.round((roadmapTotals.done / roadmapTotals.total) * 100) : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 rounded-xl bg-[#111A2E] border border-slate-400/15 animate-pulse" />
        <CardGridSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Greeting & Quick Actions */}
      <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <p className="text-xs text-[#22D3EE] font-medium">
            {profile?.role} Workspace · {profile?.department || 'General'} · Year{' '}
            {profile?.yearOfStudy || 1}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mt-1">
            Welcome back, {profile?.displayName}
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Access grounded college guidance, academic status, campus notices, and your career
            roadmap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-4 h-4" />
            Ask AI Assistant
          </Link>
          <Link
            to="/career/assessment"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#16213A] hover:bg-[#1E2B4A] border border-slate-400/20 text-[#F8FAFC] text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-[#22D3EE]" />
            Career Assessment
          </Link>
          {academics.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDemo}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1020] hover:bg-[#16213A] border border-slate-400/20 text-[#C4B5FD] text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              {seeding ? 'Populating...' : 'Load Sample Data'}
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Tabular KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5">
          <p className="text-xs text-[#94A3B8]">Average Attendance</p>
          <p className="font-mono text-2xl font-semibold text-[#F8FAFC] mt-2 tabular-nums">
            {avgAttendance !== null ? `${avgAttendance}%` : '—'}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1">
            {academics.length} enrolled course{academics.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5">
          <p className="text-xs text-[#94A3B8]">Registered Events</p>
          <p className="font-mono text-2xl font-semibold text-[#22D3EE] mt-2 tabular-nums">
            {registrationsCount}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1">{events.length} active campus listings</p>
        </div>

        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5">
          <p className="text-xs text-[#94A3B8]">Open Support Tickets</p>
          <p className="font-mono text-2xl font-semibold text-[#C4B5FD] mt-2 tabular-nums">
            {openTicketsCount}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1">{tickets.length} total requests logged</p>
        </div>

        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5">
          <p className="text-xs text-[#94A3B8]">Career Roadmap Progress</p>
          <p className="font-mono text-2xl font-semibold text-[#22C55E] mt-2 tabular-nums">
            {topRec ? `${roadmapPct}%` : 'Not Started'}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1 truncate">
            {topRec ? topRec.careerTitle : 'Take assessment to generate'}
          </p>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Announcements & Academics */}
        <div className="lg:col-span-7 space-y-6">
          {/* Announcements */}
          <section className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#C4B5FD]" />
                <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Recent Announcements
                </h3>
              </div>
              <Link
                to="/announcements"
                className="text-xs text-[#C4B5FD] hover:text-[#F8FAFC] inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {announcements.length === 0 ? (
              <p className="text-sm text-[#94A3B8] py-4">
                No announcements published yet. Staff and administrators can publish notices from
                the Announcements page.
              </p>
            ) : (
              <div className="divide-y divide-slate-400/10">
                {announcements.map((a) => (
                  <Link
                    key={a.id}
                    to="/announcements"
                    className="block py-3.5 first:pt-0 last:pb-0 hover:bg-[#16213A]/50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <p className="text-xs text-[#94A3B8]">
                      {a.category} · {a.targetAudience}
                    </p>
                    <p className="text-sm font-medium text-[#F8FAFC] mt-1">{a.title}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Academic Overview */}
          <section className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#22D3EE]" />
                <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Academic Overview
                </h3>
              </div>
              <Link
                to="/academics"
                className="text-xs text-[#C4B5FD] hover:text-[#F8FAFC] inline-flex items-center gap-1"
              >
                Full schedule <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {academics.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No course records yet"
                description="Load sample courses or ask your faculty advisor to sync verified semester courses."
                actionLabel="Load Sample Data"
                onAction={handleSeedDemo}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-400/15 text-xs text-[#94A3B8]">
                      <th className="pb-2.5 font-medium">Course</th>
                      <th className="pb-2.5 font-medium text-right">Attendance</th>
                      <th className="pb-2.5 font-medium text-right">Next Exam</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400/10">
                    {academics.map((course) => (
                      <tr key={course.id} className="h-11">
                        <td className="py-2 pr-3">
                          <span className="font-mono text-xs text-[#22D3EE] mr-2">
                            {course.courseCode}
                          </span>
                          <span className="text-[#F8FAFC]">{course.courseTitle}</span>
                        </td>
                        <td
                          className={`py-2 text-right font-mono tabular-nums ${
                            course.attendancePct < 75 ? 'text-amber-400' : 'text-[#22C55E]'
                          }`}
                        >
                          {course.attendancePct}%
                        </td>
                        <td className="py-2 pl-3 text-right text-xs text-[#94A3B8] font-mono tabular-nums">
                          {course.nextExamDate || 'TBD'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right 5 cols: Recent Chats, Events & Career */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recent Chatbot Conversations */}
          <section className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#8B5CF6]" />
                <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Recent AI Conversations
                </h3>
              </div>
              <Link
                to="/chat"
                className="text-xs text-[#C4B5FD] hover:text-[#F8FAFC] inline-flex items-center gap-1"
              >
                Open chat <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {sessions.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">
                No conversations yet. Start a grounded Q&amp;A session in AI Assistant.
              </p>
            ) : (
              <div className="divide-y divide-slate-400/10">
                {sessions.map((s) => (
                  <Link
                    key={s.id}
                    to="/chat"
                    className="block py-3 first:pt-0 last:pb-0 hover:text-[#C4B5FD] transition-colors"
                  >
                    <p className="text-sm font-medium text-[#F8FAFC] truncate">{s.title}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5 truncate">
                      {s.lastMessagePreview || `${s.messageCount} messages`}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming Events */}
          <section className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#22D3EE]" />
                <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Upcoming Events
                </h3>
              </div>
              <Link
                to="/events"
                className="text-xs text-[#C4B5FD] hover:text-[#F8FAFC] inline-flex items-center gap-1"
              >
                Explore <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {events.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">No upcoming events posted yet.</p>
            ) : (
              <div className="divide-y divide-slate-400/10">
                {events.map((ev) => (
                  <Link
                    key={ev.id}
                    to="/events"
                    className="block py-3 first:pt-0 last:pb-0 hover:bg-[#16213A]/50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <p className="text-xs text-[#22D3EE]">
                      {ev.category} · {ev.eventDate}
                    </p>
                    <p className="text-sm font-medium text-[#F8FAFC] mt-0.5">{ev.title}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{ev.location}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Quick Support Link */}
          <section className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <LifeBuoy className="w-5 h-5 text-[#C4B5FD] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F8FAFC]">Need official help?</p>
                <p className="text-xs text-[#94A3B8]">
                  Raise a tracked ticket with any campus department.
                </p>
              </div>
            </div>
            <Link
              to="/tickets"
              className="px-3.5 py-2 rounded-lg bg-[#16213A] hover:bg-[#1E2B4A] border border-slate-400/20 text-xs font-medium text-[#F8FAFC] whitespace-nowrap"
            >
              Open Desk
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
