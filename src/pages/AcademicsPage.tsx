import React, { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, CalendarClock, CheckCircle2, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createAcademicRecord, listAcademicRecords } from '../services/firestoreData';
import { EmptyState, TableSkeleton } from '../components/LoadingSkeleton';
import type { AcademicRecord } from '../types/campusiq';

export function AcademicsPage() {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();
  const [records, setRecords] = useState<AcademicRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [semester, setSemester] = useState('Semester 5');
  const [credits, setCredits] = useState(4);
  const [attendancePct, setAttendancePct] = useState(85);
  const [internalMarks, setInternalMarks] = useState('');
  const [nextExamDate, setNextExamDate] = useState('');
  const [instructorName, setInstructorName] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRecords = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const data = await listAcademicRecords(firebaseUser.uid);
      setRecords(data);
    } catch (err) {
      notify(
        'Academics load failed',
        err instanceof Error ? err.message : 'Could not fetch academic records.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [firebaseUser]);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    try {
      await createAcademicRecord({
        userId: firebaseUser.uid,
        courseCode: courseCode.trim().toUpperCase(),
        courseTitle: courseTitle.trim(),
        semester: semester.trim(),
        credits: Number(credits),
        attendancePct: Number(attendancePct),
        internalMarks: internalMarks.trim() || undefined,
        nextExamDate: nextExamDate.trim() || undefined,
        instructorName: instructorName.trim() || undefined,
      });
      notify('Course added', 'Academic record saved to your profile.', 'success');
      setShowAdd(false);
      setCourseCode('');
      setCourseTitle('');
      setInternalMarks('');
      setNextExamDate('');
      setInstructorName('');
      await loadRecords();
    } catch (err) {
      notify(
        'Save failed',
        err instanceof Error ? err.message : 'Unable to save course record.',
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
            Academic Assistance &amp; Attendance
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Course enrollments, attendance thresholds (75% policy), internal assessments, and
            upcoming exam dates.
          </p>
        </div>

        {(profile?.role === 'ADMIN' || profile?.role === 'FACULTY' || records.length === 0) && (
          <button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors whitespace-nowrap self-start"
          >
            <Plus className="w-4 h-4" />
            Add Course Record
          </button>
        )}
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddCourse}
          className="rounded-xl bg-[#111A2E] border border-slate-400/20 p-6 space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
            Add Verified Course Entry
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="text"
              required
              placeholder="Code (e.g. CS301)"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="text"
              required
              placeholder="Course Title"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] sm:col-span-2"
            />
            <input
              type="text"
              required
              placeholder="Semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="number"
              min={1}
              max={10}
              placeholder="Credits"
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="number"
              min={0}
              max={100}
              placeholder="Attendance %"
              value={attendancePct}
              onChange={(e) => setAttendancePct(Number(e.target.value))}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="text"
              placeholder="Internal Marks (e.g. 26 / 30)"
              value={internalMarks}
              onChange={(e) => setInternalMarks(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
            <input
              type="text"
              placeholder="Next Exam Date"
              value={nextExamDate}
              onChange={(e) => setNextExamDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
            />
          </div>
          <input
            type="text"
            placeholder="Instructor Name"
            value={instructorName}
            onChange={(e) => setInstructorName(e.target.value)}
            className="w-full sm:w-1/2 px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium"
            >
              {saving ? 'Saving...' : 'Save Course'}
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

      {loading ? (
        <TableSkeleton rows={4} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No academic records found"
          description="Add a course record or populate sample data from the Overview dashboard."
          actionLabel="Add Course Record"
          onAction={() => setShowAdd(true)}
        />
      ) : (
        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-400/15 text-xs text-[#94A3B8]">
                <th className="py-3.5 px-5 font-medium">Course</th>
                <th className="py-3.5 px-4 font-medium">Semester</th>
                <th className="py-3.5 px-4 font-medium">Instructor</th>
                <th className="py-3.5 px-4 font-medium text-right">Credits</th>
                <th className="py-3.5 px-4 font-medium text-right">Internals</th>
                <th className="py-3.5 px-4 font-medium text-right">Attendance</th>
                <th className="py-3.5 px-5 font-medium text-right">Next Exam</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {records.map((rec) => {
                const low = rec.attendancePct < 75;
                return (
                  <tr key={rec.id} className="hover:bg-[#16213A]/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <span className="font-mono text-xs text-[#22D3EE] mr-2">
                        {rec.courseCode}
                      </span>
                      <span className="font-medium text-[#F8FAFC]">{rec.courseTitle}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#94A3B8]">{rec.semester}</td>
                    <td className="py-3.5 px-4 text-xs text-[#94A3B8]">
                      {rec.instructorName || 'Department Faculty'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#F8FAFC]">
                      {rec.credits}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#F8FAFC]">
                      {rec.internalMarks || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      <span
                        className={`inline-flex items-center justify-end gap-1.5 ${
                          low ? 'text-amber-400' : 'text-[#22C55E]'
                        }`}
                      >
                        {low ? (
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {rec.attendancePct}%
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right text-xs font-mono tabular-nums text-[#94A3B8]">
                      <span className="inline-flex items-center justify-end gap-1.5">
                        <CalendarClock className="w-3.5 h-3.5 text-[#C4B5FD]" />
                        {rec.nextExamDate || 'Check Exam Cell'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
