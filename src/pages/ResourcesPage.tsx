import React, { useEffect, useMemo, useState } from 'react';
import { Download, FolderOpen, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createResource, deleteResource, listResources } from '../services/firestoreData';
import { CardGridSkeleton, EmptyState } from '../components/LoadingSkeleton';
import type { AcademicResource, ResourceCategory } from '../types/campusiq';

const RESOURCE_CATEGORIES: Array<'All' | ResourceCategory> = [
  'All',
  'Notes',
  'Question Paper',
  'Tutorial',
  'Reference',
  'Syllabus',
];

export function ResourcesPage() {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();

  const [resources, setResources] = useState<AcademicResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<'All' | ResourceCategory>('All');
  const [search, setSearch] = useState('');

  // Staff upload form
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [semester, setSemester] = useState('Semester 5');
  const [newCategory, setNewCategory] = useState<ResourceCategory>('Notes');
  const [description, setDescription] = useState('');
  const [contentSummary, setContentSummary] = useState('');
  const [saving, setSaving] = useState(false);

  const isStaff = profile?.role === 'ADMIN' || profile?.role === 'FACULTY';

  const loadResources = async () => {
    setLoading(true);
    try {
      const data = await listResources();
      setResources(data);
    } catch (err) {
      notify(
        'Resources load failed',
        err instanceof Error ? err.message : 'Unable to fetch study materials.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      const catOk = category === 'All' || r.category === category;
      const qOk =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.subjectCode.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [resources, category, search]);

  const handleDownloadNotes = (res: AcademicResource) => {
    const body = `${res.title}\nSubject: ${res.subjectCode} · ${res.department} (${res.semester || 'All Semesters'})\nCategory: ${res.category}\n\n${res.description || ''}\n\n${res.contentSummary || 'Verified academic resource.'}`;
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = res.fileName || `${res.subjectCode.toLowerCase()}_resource.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify('Resource downloaded', `${res.subjectCode} study file saved.`, 'success');
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    try {
      await createResource({
        title: title.trim(),
        subjectCode: subjectCode.trim().toUpperCase(),
        department: department.trim(),
        semester: semester.trim(),
        category: newCategory,
        description: description.trim(),
        contentSummary: contentSummary.trim(),
        fileName: `${subjectCode.trim().toLowerCase()}_${newCategory.toLowerCase().replace(/\s+/g, '_')}.txt`,
        uploadedBy: firebaseUser.uid,
      });
      notify('Resource added', 'Published to the student Resource Library.', 'success');
      setShowAdd(false);
      setTitle('');
      setSubjectCode('');
      setDescription('');
      setContentSummary('');
      await loadResources();
    } catch (err) {
      notify(
        'Upload failed',
        err instanceof Error ? err.message : 'Unable to save resource.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Academic Resource Library
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Subject notes, previous question papers, tutorials, and official syllabi.
          </p>
        </div>

        {isStaff && (
          <button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors whitespace-nowrap self-start"
          >
            <Plus className="w-4 h-4" />
            Add Resource
          </button>
        )}
      </div>

      {showAdd && isStaff && (
        <form
          onSubmit={handleAddResource}
          className="rounded-xl bg-[#111A2E] border border-slate-400/20 p-6 space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
            Publish Study Material
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <input
              type="text"
              required
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="text"
              required
              placeholder="Subject Code (CS301)"
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as ResourceCategory)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            >
              {RESOURCE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="text"
              placeholder="Semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
          </div>
          <input
            type="text"
            placeholder="Brief Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
          />
          <textarea
            rows={4}
            required
            placeholder="Study notes content, syllabus topics, or question bank text..."
            value={contentSummary}
            onChange={(e) => setContentSummary(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium"
            >
              {saving ? 'Saving...' : 'Publish Resource'}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#94A3B8]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#111A2E] border border-slate-400/15">
          {RESOURCE_CATEGORIES.map((cat) => (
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
            placeholder="Search by subject or code..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#111A2E] border border-slate-400/15 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No resources match this search"
          description="Try another subject code or category filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#22D3EE] mb-2">
                  <span>
                    {res.subjectCode} · {res.category}
                  </span>
                  {isStaff && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteResource(res.id);
                        setResources((prev) => prev.filter((x) => x.id !== res.id));
                        notify('Resource removed', undefined, 'info');
                      }}
                      className="text-[#94A3B8] hover:text-red-400"
                      aria-label="Delete resource"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <h3 className="font-display text-base font-semibold text-[#F8FAFC]">{res.title}</h3>
                <p className="text-xs text-[#94A3B8] mt-1">
                  {res.department} · {res.semester || 'General'}
                </p>
                {res.description && (
                  <p className="text-xs text-[#94A3B8] mt-2.5 leading-relaxed">{res.description}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleDownloadNotes(res)}
                className="w-full py-2 px-3.5 rounded-lg bg-[#16213A] hover:bg-[#1E2B4A] border border-slate-400/20 text-xs font-medium text-[#F8FAFC] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-[#C4B5FD]" />
                Download Study Material
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
