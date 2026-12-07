import React, { useEffect, useMemo, useState } from 'react';
import { Check, Megaphone, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncements,
  listReadAnnouncementIds,
  logAuditEvent,
  markAnnouncementRead,
} from '../services/firestoreData';
import { CardGridSkeleton, EmptyState } from '../components/LoadingSkeleton';
import type { Announcement, AnnouncementCategory } from '../types/campusiq';

const CATEGORIES: Array<'All' | AnnouncementCategory> = [
  'All',
  'Academic',
  'Examinations',
  'Placements',
  'Scholarships',
  'Campus Life',
  'Administration',
];

export function AnnouncementsPage() {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<'All' | AnnouncementCategory>('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Announcement | null>(null);

  // Staff composer
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [newCategory, setNewCategory] = useState<AnnouncementCategory>('Academic');
  const [targetAudience, setTargetAudience] = useState('All Students');
  const [pinned, setPinned] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const isStaff = profile?.role === 'ADMIN' || profile?.role === 'FACULTY';

  const loadData = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [annData, reads] = await Promise.all([
        listAnnouncements(),
        listReadAnnouncementIds(firebaseUser.uid),
      ]);
      setAnnouncements(annData);
      setReadIds(reads);
    } catch (err) {
      notify(
        'Announcements failed',
        err instanceof Error ? err.message : 'Unable to fetch announcements.',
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
    return announcements.filter((a) => {
      const catOk = category === 'All' || a.category === category;
      const searchOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q) ||
        a.targetAudience.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [announcements, category, search]);

  const handleOpenDetail = async (item: Announcement) => {
    setSelected(item);
    if (firebaseUser && !readIds.has(item.id)) {
      try {
        await markAnnouncementRead(firebaseUser.uid, item.id);
        setReadIds((prev) => new Set(prev).add(item.id));
      } catch {
        // Silent fallback if read receipt skipped
      }
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) return;
    setPublishing(true);
    try {
      const id = await createAnnouncement({
        title: title.trim(),
        summary: summary.trim() || content.trim().slice(0, 140),
        content: content.trim(),
        category: newCategory,
        targetAudience: targetAudience.trim(),
        pinned,
        authorId: firebaseUser.uid,
        authorName: profile.displayName,
      });
      await logAuditEvent({
        actorId: firebaseUser.uid,
        actorRole: profile.role,
        action: 'PUBLISH_ANNOUNCEMENT',
        targetType: 'announcement',
        targetId: id,
        summary: `Published announcement "${title.trim()}"`,
      });
      notify('Announcement published', 'Students can now view this notice.', 'success');
      setShowComposer(false);
      setTitle('');
      setSummary('');
      setContent('');
      setPinned(false);
      await loadData();
    } catch (err) {
      notify(
        'Publish failed',
        err instanceof Error ? err.message : 'Could not publish announcement.',
        'error',
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteAnnouncement(id);
    if (selected?.id === id) setSelected(null);
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    notify('Announcement deleted', undefined, 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Campus Announcements
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Verified notices across examinations, placements, scholarships, and academic offices.
          </p>
        </div>

        {isStaff && (
          <button
            type="button"
            onClick={() => setShowComposer((p) => !p)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors whitespace-nowrap self-start"
          >
            <Plus className="w-4 h-4" />
            Publish Notice
          </button>
        )}
      </div>

      {showComposer && isStaff && (
        <form
          onSubmit={handlePublish}
          className="rounded-xl bg-[#111A2E] border border-slate-400/20 p-6 space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
            New Official Announcement
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Announcement Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as AnnouncementCategory)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            >
              {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Short Summary (Optional)"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="text"
              required
              placeholder="Target Audience (e.g. B.Tech Sem V)"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
          </div>
          <textarea
            rows={4}
            required
            placeholder="Full announcement details..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-[#94A3B8] cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="rounded border-slate-400/30 text-[#8B5CF6]"
              />
              Pin announcement
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="px-4 py-2 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#94A3B8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={publishing}
                className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium"
              >
                {publishing ? 'Publishing...' : 'Publish'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search & Segmented Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#111A2E] border border-slate-400/15">
          {CATEGORIES.map((cat) => (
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
            placeholder="Search notices..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#111A2E] border border-slate-400/15 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements match this filter"
          description="Try selecting a different category or clearing your search query."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {filtered.map((item) => {
              const isRead = readIds.has(item.id);
              const isSelected = selected?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => handleOpenDetail(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handleOpenDetail(item)}
                  className={`rounded-xl bg-[#111A2E] border p-5 cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-[#8B5CF6]'
                      : 'border-slate-400/15 hover:border-slate-400/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-xs text-[#94A3B8] mb-2">
                    <span className="truncate">
                      {item.category} · {item.targetAudience}
                    </span>
                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      {item.pinned && <Pin className="w-3.5 h-3.5 text-[#22D3EE]" />}
                      {isRead ? (
                        <span className="inline-flex items-center gap-1 text-[#22C55E]">
                          <Check className="w-3.5 h-3.5" /> Read
                        </span>
                      ) : (
                        <span className="text-[#C4B5FD] font-medium">Unread</span>
                      )}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#94A3B8] mt-1.5 line-clamp-2 leading-relaxed">
                    {item.summary || item.content}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            {selected ? (
              <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 sticky top-24 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#22D3EE]">
                      {selected.category} · {selected.targetAudience}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#F8FAFC] mt-1">
                      {selected.title}
                    </h3>
                  </div>
                  {isStaff && (
                    <button
                      type="button"
                      onClick={() => handleDelete(selected.id)}
                      className="p-2 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-[#16213A]"
                      aria-label="Delete announcement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-[#94A3B8] pb-3 border-b border-slate-400/15">
                  Published by {selected.authorName}
                </p>
                <p className="text-sm text-[#F8FAFC] leading-relaxed whitespace-pre-wrap">
                  {selected.content}
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-8 text-center text-sm text-[#94A3B8]">
                Select an announcement to read the full notice and mark it as read.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
