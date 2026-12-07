import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Moon,
  Save,
  Shield,
  Sun,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import type { NotificationPrefs } from '../types/campusiq';

export function SettingsPage() {
  const {
    profile,
    privateProfile,
    knownAccounts,
    updateProfileSettings,
    switchAccount,
    removeKnownAccount,
  } = useAuth();
  const { theme, setTheme } = useTheme();
  const { notify } = useToast();

  const [prefs, setPrefs] = useState<NotificationPrefs>(
    privateProfile?.notificationPrefs ?? {
      announcements: true,
      events: true,
      tickets: true,
      academics: true,
      career: true,
    },
  );
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [switchingUid, setSwitchingUid] = useState<string | null>(null);

  useEffect(() => {
    if (privateProfile?.notificationPrefs) {
      setPrefs(privateProfile.notificationPrefs);
    }
  }, [privateProfile]);

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingPrefs(true);
    try {
      await updateProfileSettings({
        displayName: profile.displayName,
        department: profile.department || 'Computer Science',
        degree: profile.degree || 'B.Tech',
        yearOfStudy: profile.yearOfStudy || 3,
        rollNumber: privateProfile?.rollNumber || '',
        phone: privateProfile?.phone || '',
        cgpa: privateProfile?.cgpa,
        interests: privateProfile?.interests || [],
        notificationPrefs: prefs,
      });
      notify('Settings saved', 'Your notification preferences were updated.', 'success');
    } catch (err) {
      notify(
        'Save failed',
        err instanceof Error ? err.message : 'Unable to save settings.',
        'error',
      );
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleSwitchAccount = async (emailHint?: string, uid?: string) => {
    setSwitchingUid(uid || 'new');
    try {
      await switchAccount(emailHint);
      notify('Account switched', 'Signed into the selected CampusIQ account.', 'success');
    } catch (err) {
      notify(
        'Account switch cancelled',
        err instanceof Error ? err.message : 'Could not switch accounts.',
        'info',
      );
    } finally {
      setSwitchingUid(null);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">Settings</h2>
        <p className="text-sm text-[#94A3B8] mt-1">
          Configure appearance, notification alerts, privacy controls, and multi-user sessions.
        </p>
      </div>

      {/* Appearance & Theme */}
      <section className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-400/15 pb-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">Appearance</h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Choose your preferred workspace color mode across all devices.
            </p>
          </div>
          {theme === 'dark' ? (
            <Moon className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 ${
              theme === 'dark'
                ? 'bg-[#8B5CF6]/15 border-[#8B5CF6] text-[#F8FAFC]'
                : 'bg-[#0B1020] border-slate-400/15 text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Moon className="w-4 h-4 text-[#C4B5FD]" />
              <div>
                <p className="text-sm font-medium text-[#F8FAFC]">Midnight Dark</p>
                <p className="text-xs text-[#94A3B8]">Low-glare dark workspace</p>
              </div>
            </div>
            {theme === 'dark' && <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />}
          </button>

          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 ${
              theme === 'light'
                ? 'bg-[#8B5CF6]/15 border-[#8B5CF6] text-[#F8FAFC]'
                : 'bg-[#0B1020] border-slate-400/15 text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sun className="w-4 h-4 text-amber-400" />
              <div>
                <p className="text-sm font-medium text-[#F8FAFC]">Daylight Clean</p>
                <p className="text-xs text-[#94A3B8]">High-contrast light mode</p>
              </div>
            </div>
            {theme === 'light' && <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />}
          </button>
        </div>
      </section>

      {/* Multi-User Account Switching */}
      <section className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/15 pb-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                Multi-User Account Switcher
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Switch between Student, Faculty, or Admin accounts on this browser.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={switchingUid !== null}
            onClick={() => handleSwitchAccount()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{switchingUid === 'new' ? 'Opening Google...' : 'Add / Switch Account'}</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {knownAccounts.map((acc) => {
            const isCurrent = acc.uid === profile?.uid;
            return (
              <div
                key={acc.uid}
                className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                  isCurrent
                    ? 'bg-[#16213A] border-[#8B5CF6]/40'
                    : 'bg-[#0B1020] border-slate-400/15'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F8FAFC] truncate">
                    {acc.displayName}{' '}
                    <span className="font-mono text-[11px] text-[#22D3EE] ml-1.5">
                      {acc.role}
                    </span>
                  </p>
                  <p className="text-xs text-[#94A3B8] truncate">
                    {acc.email || 'Verified account'} · {acc.department || 'General'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isCurrent ? (
                    <span className="text-xs font-medium text-[#22C55E]">Active Session</span>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={switchingUid !== null}
                        onClick={() => handleSwitchAccount(acc.email, acc.uid)}
                        className="px-3 py-1.5 rounded-lg bg-[#16213A] hover:bg-[#1E2B4A] border border-slate-400/20 text-xs font-medium text-[#F8FAFC] transition-colors"
                      >
                        {switchingUid === acc.uid ? 'Switching...' : 'Switch'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeKnownAccount(acc.uid)}
                        className="p-1.5 rounded-lg text-[#94A3B8] hover:text-red-400 transition-colors"
                        aria-label={`Remove ${acc.displayName} from remembered list`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Notification Settings */}
      <form
        onSubmit={handleSavePrefs}
        className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-400/15 pb-3">
          <Bell className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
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

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={savingPrefs}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{savingPrefs ? 'Saving...' : 'Save Notification Settings'}</span>
          </button>

          <Link
            to="/profile"
            className="text-xs font-medium text-[#C4B5FD] hover:underline"
          >
            Edit Academic Profile &amp; Contact Details &rarr;
          </Link>
        </div>
      </form>

      {/* Privacy & Security Overview */}
      <section className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5 flex items-start gap-3">
        <Shield className="w-5 h-5 text-[#22C55E] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-[#94A3B8] space-y-1 leading-relaxed">
          <p className="text-sm font-medium text-[#F8FAFC]">Private Identity Vault</p>
          <p>
            Sensitive fields (email, roll/staff ID, phone, and CGPA) are stored in your isolated
            private subcollection and protected by verified Firebase Authentication tokens.
          </p>
        </div>
      </section>
    </div>
  );
}
