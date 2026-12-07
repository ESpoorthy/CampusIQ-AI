import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, GraduationCap, KeyRound, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

type AuthTab = 'signin' | 'register' | 'recovery';

export function AuthPage() {
  const { firebaseUser, profile, signInWithGoogle, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AuthTab>('signin');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && firebaseUser && profile) {
      navigate(profile.onboardingCompleted ? '/dashboard' : '/onboarding', { replace: true });
    }
  }, [firebaseUser, profile, loading, navigate]);

  const handleGoogleAuth = async () => {
    setBusy(true);
    try {
      await signInWithGoogle();
      notify('Authenticated', 'Signed in to CampusIQ successfully.', 'success');
    } catch (err) {
      notify(
        'Sign-In Cancelled or Failed',
        err instanceof Error ? err.message : 'Please try signing in again.',
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] flex flex-col justify-between p-6">
      <div className="max-w-[1100px] w-full mx-auto flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to CampusIQ
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-lg bg-[#111A2E] hover:bg-[#16213A] border border-slate-400/20 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 text-[#8B5CF6]" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="max-w-md w-full mx-auto my-10 rounded-2xl bg-[#111A2E] border border-slate-400/20 p-7 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 flex items-center justify-center text-[#C4B5FD]">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold text-[#F8FAFC]">CampusIQ Access</h1>
            <p className="text-xs text-[#94A3B8]">Role-protected student, faculty &amp; admin portal</p>
          </div>
        </div>

        {/* Segmented Auth Mode Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0B1020] border border-slate-400/15 mb-6">
          {[
            { id: 'signin' as const, label: 'Sign In' },
            { id: 'register' as const, label: 'Sign Up' },
            { id: 'recovery' as const, label: 'Recovery' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#16213A] text-[#F8FAFC] shadow-sm'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'recovery' ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#0B1020] border border-slate-400/15 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[#F8FAFC]">
                <KeyRound className="w-4 h-4 text-[#22D3EE]" />
                <span>Account &amp; Password Recovery</span>
              </div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                CampusIQ authenticates through verified Google &amp; institutional Workspace
                accounts. To reset your institutional password or recover account access, use your
                Google Account Recovery portal or contact your college IT Helpdesk.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTab('signin')}
              className="w-full py-2.5 px-4 rounded-lg bg-[#16213A] hover:bg-[#1E2B4A] border border-slate-400/20 text-sm font-medium text-[#F8FAFC] transition-colors"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                {tab === 'register' ? 'Create your CampusIQ profile' : 'Welcome back to CampusIQ'}
              </h2>
              <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                {tab === 'register'
                  ? 'New accounts start in onboarding where you configure your department, degree, and interests.'
                  : 'Sign in with your verified Google account to resume conversations, tickets, and roadmaps.'}
              </p>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleAuth}
              className="w-full py-3 px-4 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2.5"
            >
              <span>
                {busy
                  ? 'Connecting...'
                  : tab === 'register'
                    ? 'Continue with Google to Register'
                    : 'Sign in with Google'}
              </span>
            </button>

            <div className="pt-4 border-t border-slate-400/15 space-y-2.5 text-xs text-[#94A3B8]">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                <span>Verified session tokens &amp; strict PII isolation per user account.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
                <span>
                  Institutional role permissions (Student, Faculty, Admin) enforced server-side and
                  in Firestore rules.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-[#94A3B8]">
        CampusIQ · Intelligent Student Assistance &amp; Career Navigation
      </p>
    </div>
  );
}
