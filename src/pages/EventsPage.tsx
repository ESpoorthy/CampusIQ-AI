import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Plus, Search, Trash2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  cancelEventRegistration,
  createEvent,
  createNotification,
  deleteEvent,
  listEvents,
  listMyEventRegistrations,
  registerForEvent,
} from '../services/firestoreData';
import { CardGridSkeleton, EmptyState } from '../components/LoadingSkeleton';
import type { CampusEvent, EventCategory, EventRegistration } from '../types/campusiq';

const EVENT_CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Workshop',
  'Hackathon',
  'Seminar',
  'Placement Drive',
  'Internship',
  'Competition',
  'Cultural',
];

export function EventsPage() {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();

  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<'All' | EventCategory>('All');
  const [search, setSearch] = useState('');

  // Staff create form
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [newCategory, setNewCategory] = useState<EventCategory>('Workshop');
  const [organizer, setOrganizer] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [capacity, setCapacity] = useState(100);
  const [creating, setCreating] = useState(false);

  const isStaff = profile?.role === 'ADMIN' || profile?.role === 'FACULTY';

  const loadData = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [evts, regs] = await Promise.all([
        listEvents(),
        listMyEventRegistrations(firebaseUser.uid),
      ]);
      setEvents(evts);
      setRegistrations(regs);
    } catch (err) {
      notify(
        'Events load failed',
        err instanceof Error ? err.message : 'Unable to fetch campus events.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [firebaseUser]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      const catOk = category === 'All' || e.category === category;
      const qOk =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.organizer.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [events, category, search]);

  const regByEventId = useMemo(() => {
    const map = new Map<string, EventRegistration>();
    for (const r of registrations) {
      map.set(r.eventId, r);
    }
    return map;
  }, [registrations]);

  const handleRegister = async (ev: CampusEvent) => {
    if (!firebaseUser || !profile) return;
    try {
      await registerForEvent({
        userId: firebaseUser.uid,
        userName: profile.displayName,
        eventId: ev.id,
        eventTitle: ev.title,
      });
      await createNotification({
        userId: firebaseUser.uid,
        title: `Registered: ${ev.title}`,
        body: `Scheduled for ${ev.eventDate} at ${ev.location}.`,
        category: 'Event',
        link: '/events',
        read: false,
      });
      notify('Registration confirmed', `You are registered for ${ev.title}.`, 'success');
      await loadData();
    } catch (err) {
      notify(
        'Registration failed',
        err instanceof Error ? err.message : 'Unable to complete event registration.',
        'error',
      );
    }
  };

  const handleCancel = async (reg: EventRegistration) => {
    try {
      await cancelEventRegistration(reg.id);
      notify('Registration cancelled', `Cancelled registration for ${reg.eventTitle}.`, 'info');
      await loadData();
    } catch (err) {
      notify(
        'Cancellation failed',
        err instanceof Error ? err.message : 'Unable to cancel registration.',
        'error',
      );
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setCreating(true);
    try {
      await createEvent({
        title: title.trim(),
        description: description.trim(),
        category: newCategory,
        organizer: organizer.trim(),
        location: location.trim(),
        eventDate: eventDate.trim(),
        deadline: deadline.trim() || undefined,
        capacity: Number(capacity) || 100,
        createdBy: firebaseUser.uid,
      });
      notify('Event published', 'Campus event is now open for student registration.', 'success');
      setShowCreate(false);
      setTitle('');
      setDescription('');
      setOrganizer('');
      setLocation('');
      setEventDate('');
      setDeadline('');
      await loadData();
    } catch (err) {
      notify(
        'Create failed',
        err instanceof Error ? err.message : 'Could not publish event.',
        'error',
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Events &amp; Placement Opportunities
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Hackathons, technical workshops, seminars, internships, and placement drives.
          </p>
        </div>

        {isStaff && (
          <button
            type="button"
            onClick={() => setShowCreate((p) => !p)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors whitespace-nowrap self-start"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </button>
        )}
      </div>

      {showCreate && isStaff && (
        <form
          onSubmit={handleCreateEvent}
          className="rounded-xl bg-[#111A2E] border border-slate-400/20 p-6 space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
            Publish Campus Event or Opportunity
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Event Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as EventCategory)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            >
              {EVENT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Organizer (e.g. AI Cell)"
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="text"
              required
              placeholder="Location / Venue"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="text"
              required
              placeholder="Date & Time (e.g. 2026-12-22 · 10:00 AM)"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Registration Deadline (Optional)"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="number"
              min={1}
              max={5000}
              placeholder="Capacity"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Event description, eligibility, and agenda..."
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
              {creating ? 'Publishing...' : 'Publish Event'}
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

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#111A2E] border border-slate-400/15">
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#8B5CF6] text-white'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#111A2E] border border-slate-400/15 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events match your filters"
          description="Check back soon for new hackathons, workshops, and placement drives."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((ev) => {
            const reg = regByEventId.get(ev.id);
            const isRegistered = reg?.status === 'Registered';
            return (
              <div
                key={ev.id}
                className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-[#22D3EE] mb-2">
                    <span>
                      {ev.category} · {ev.organizer}
                    </span>
                    {isStaff && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteEvent(ev.id);
                          setEvents((prev) => prev.filter((x) => x.id !== ev.id));
                          notify('Event removed', undefined, 'info');
                        }}
                        className="text-[#94A3B8] hover:text-red-400 p-1"
                        aria-label="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">{ev.title}</h3>
                  <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">{ev.description}</p>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-400/15">
                  <div className="grid grid-cols-2 gap-2 text-xs text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#C4B5FD]" />
                      {ev.eventDate}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#22D3EE]" />
                      {ev.location}
                    </span>
                    {ev.capacity && (
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
                        Capacity: <span className="font-mono tabular-nums">{ev.capacity}</span>
                      </span>
                    )}
                    {ev.deadline && <span>Deadline: {ev.deadline}</span>}
                  </div>

                  {isRegistered && reg ? (
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#22C55E]">
                        <CheckCircle2 className="w-4 h-4" /> Registered
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCancel(reg)}
                        className="px-3.5 py-2 rounded-lg bg-[#0B1020] hover:bg-[#16213A] border border-slate-400/20 text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
                      >
                        Cancel Registration
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRegister(ev)}
                      className="w-full py-2.5 px-4 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors"
                    >
                      Register Now
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
