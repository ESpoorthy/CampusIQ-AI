import React, { useState } from 'react';
import { Bell, Check, Save, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { NotificationPrefs } from '../types/campusiq';

const INTEREST_OPTIONS = [
  'Artificial Intelligence',
  'Software Development',
  'Data Science',
  'Cybersecurity',
  'Cloud Computing',
  'UI/UX Design',
  'Product Building',
  'Research',
  'Entrepreneurship',
];

export function ProfilePage() {
  const { profile, privateProfile, updateProfileSettings } = useAuth();
  const { notify } = useToast();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [department, setDepartment] = useState(profile?.department || 'Computer Science');
  const [degree, setDegree] = useState(profile?.degree || 'B.Tech');
  const [yearOfStudy, setYearOfStudy] = useState<number>(profile?.yearOfStudy || 3);
  const [rollNumber, setRollNumber] = useState(privateProfile?.rollNumber || '');
  const [phone, setPhone] = useState(privateProfile?.phone || '');
  const [cgpa, setCgpa] = useState<string>(
    privateProfile?.cgpa !== undefined ? String(privateProfile.cgpa) : '',
  );
  const [interests, setInterests] = useState<string[]>(privateProfile?.interests || []);
  const [prefs, setPrefs] = useState<NotificationPrefs>(
    privateProfile?.notificationPrefs ?? {
      announcements: true,
      events: true,
      tickets: true,
      academics: true,
      career: true,
    },
  );
  const [saving, setSaving] = useState(false);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileSettings({
        displayName,
        department,
        degree,
        yearOfStudy,
        rollNumber,
        phone,
        cgpa: cgpa.trim() ? Number(cgpa) : undefined,
        interests,
        notificationPrefs: prefs,
      });
      notify('Profile updated', 'Your profile and notification preferences were saved.', 'success');
    } catch (err) {
      notify(
        'Update failed',
        err instanceof Error ? err.message : 'Unable to save profile changes.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
          Profile &amp; Preferences
        </h2>
        <p className="text-sm text-[#94A3B8] mt-1">
          Manage your academic identity, private contact records, and notification settings.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-400/15 pb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                Academic &amp; Personal Details
              </h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Signed-in email: {privateProfile?.email || 'Verified Account'} · Role:{' '}
                <span className="text-[#C4B5FD] font-medium">{profile?.role}</span>
              </p>
            </div>
            <Shield className="w-5 h-5 text-[#22C55E]" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="p-name">
                Full Name
              </label>
              <input
                id="p-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="p-roll">
                Roll / Staff ID
              </label>
              <input
                id="p-roll"
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="p-dept">
                Department
              </label>
              <input
                id="p-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="p-degree">
                Degree
              </label>
              <input
                id="p-degree"
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="p-year">
                Year of Study
              </label>
              <input
                id="p-year"
                type="number"
                min={1}
                max={8}
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="p-cgpa">
                CGPA (0–10)
              </label>
              <input
                id="p-cgpa"
                type="number"
                step="0.01"
                min={0}
                max={10}
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="p-phone">
              Phone Number (Private)
            </label>
            <input
              id="p-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-[#94A3B8] mb-2">Interests</p>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => {
                const selected = interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-[#F8FAFC]'
                        : 'bg-[#0B1020] border-slate-400/20 text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 text-[#C4B5FD]" />}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-400/15 pb-3">
            <Bell className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              Notification Preferences
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                ['announcements', 'New Campus Announcements'],
                ['events', 'Workshops & Placement Events'],
                ['tickets', 'Support Ticket Replies & Updates'],
                ['academics', 'Academic & Exam Reminders'],
                ['career', 'Career Roadmap Milestones'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-3 p-3 rounded-lg bg-[#0B1020] border border-slate-400/15 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={prefs[key]}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, [key]: e.target.checked }))}
                  className="rounded border-slate-400/30 text-[#8B5CF6] focus:ring-[#8B5CF6]"
                />
                <span className="text-sm text-[#F8FAFC]">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </form>
    </div>
  );
}
