import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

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

export function OnboardingPage() {
  const { profile, privateProfile, completeOnboarding } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [department, setDepartment] = useState(profile?.department || 'Computer Science');
  const [degree, setDegree] = useState(profile?.degree || 'B.Tech');
  const [yearOfStudy, setYearOfStudy] = useState<number>(profile?.yearOfStudy || 3);
  const [rollNumber, setRollNumber] = useState(privateProfile?.rollNumber || '');
  const [phone, setPhone] = useState(privateProfile?.phone || '');
  const [cgpa, setCgpa] = useState<string>(
    privateProfile?.cgpa !== undefined ? String(privateProfile.cgpa) : '',
  );
  const [interests, setInterests] = useState<string[]>(
    privateProfile?.interests?.length ? privateProfile.interests : ['Artificial Intelligence', 'Software Development'],
  );
  const [seedSampleData, setSeedSampleData] = useState(true);
  const [saving, setSaving] = useState(false);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      notify('Name required', 'Please enter your full name.', 'error');
      return;
    }

    setSaving(true);
    try {
      const parsedCgpa = cgpa.trim() ? Number(cgpa) : undefined;
      const result = await completeOnboarding({
        displayName,
        department,
        degree,
        yearOfStudy,
        rollNumber,
        phone,
        cgpa: parsedCgpa,
        interests,
        seedSampleData,
      });
      if (result?.warning) {
        notify('Workspace ready (AI notice)', result.warning, 'info');
      } else {
        notify('Workspace ready', 'Your CampusIQ profile has been configured.', 'success');
      }
      navigate('/dashboard');
    } catch (err) {
      notify(
        'Onboarding failed',
        err instanceof Error ? err.message : 'Unable to save onboarding details.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto rounded-2xl bg-[#111A2E] border border-slate-400/20 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-400/15">
          <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 flex items-center justify-center text-[#C4B5FD]">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-semibold text-[#F8FAFC]">
              Complete Your CampusIQ Onboarding
            </h1>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Personalize your academic dashboard, AI assistant context, and career guidance.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="ob-name">
                Full Name
              </label>
              <input
                id="ob-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
                placeholder="e.g. Ananya Reddy"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="ob-roll">
                Student / Staff ID (Optional)
              </label>
              <input
                id="ob-roll"
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
                placeholder="e.g. 24WH1A6633"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="ob-dept">
                Department
              </label>
              <select
                id="ob-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
              >
                <option value="Computer Science">Computer Science &amp; Engineering</option>
                <option value="AI & Data Science">AI &amp; Data Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics">Electronics &amp; Communication</option>
                <option value="Business & Management">Business &amp; Management</option>
                <option value="Administration">Administration</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="ob-degree">
                Degree Program
              </label>
              <select
                id="ob-degree"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
              >
                <option value="B.Tech">B.Tech / B.E.</option>
                <option value="B.Sc">B.Sc</option>
                <option value="M.Tech">M.Tech / M.S.</option>
                <option value="MBA">MBA</option>
                <option value="Ph.D">Ph.D / Faculty</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="ob-year">
                Current Year of Study
              </label>
              <select
                id="ob-year"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
                <option value={5}>Postgraduate / Advisor</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="ob-cgpa">
                Current CGPA (Optional, 0–10)
              </label>
              <input
                id="ob-cgpa"
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6] tabular-nums"
                placeholder="e.g. 8.75"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5" htmlFor="ob-phone">
              Phone (Private, Optional)
            </label>
            <input
              id="ob-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
              placeholder="+91 98765 43210"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-[#94A3B8] mb-2">Primary Areas of Interest</p>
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

          <label className="flex items-start gap-3 p-4 rounded-xl bg-[#0B1020] border border-slate-400/15 cursor-pointer">
            <input
              type="checkbox"
              checked={seedSampleData}
              onChange={(e) => setSeedSampleData(e.target.checked)}
              className="mt-1 rounded border-slate-400/30 text-[#8B5CF6] focus:ring-[#8B5CF6]"
            />
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">
                Populate labeled sample campus courses &amp; starter records
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">
                Seeds clearly labeled sample courses (and sample campus handbook / notices if
                signing in as Admin) so you can immediately test the RAG chatbot and dashboards.
              </p>
            </div>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 px-4 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {saving ? 'Initializing Workspace...' : 'Enter CampusIQ Workspace'}
          </button>
        </form>
      </div>
    </div>
  );
}
