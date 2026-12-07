import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Compass, Save, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { generateCareerRecommendationsApi } from '../services/api';
import {
  createNotification,
  listCareerAssessments,
  saveCareerAssessment,
  saveCareerRecommendations,
} from '../services/firestoreData';
import type { QuestionnaireScores } from '../types/campusiq';

const TECHNICAL_SKILLS = [
  'Data Structures',
  'Algorithms',
  'React',
  'REST APIs',
  'Databases',
  'Machine Learning',
  'Deep Learning',
  'Statistics',
  'Cloud Platforms',
  'Docker',
  'CI/CD',
  'Linux',
  'Network Security',
  'Figma',
  'User Research',
  'Data Visualization',
  'Product Strategy',
  'Git',
];

const LANGUAGES = ['Python', 'TypeScript', 'JavaScript', 'Java', 'C++', 'SQL', 'Go', 'R', 'Bash', 'Solidity'];

const SOFT_SKILLS = [
  'Communication',
  'Problem Solving',
  'Team Leadership',
  'Technical Writing',
  'Stakeholder Alignment',
  'Time Management',
];

const INTEREST_AREAS = [
  'Artificial Intelligence',
  'Software Development',
  'Data Science',
  'Cybersecurity',
  'Cloud Computing',
  'UI/UX Design',
  'Product Building',
  'Research',
  'Business Strategy',
  'Automation',
  'Entrepreneurship',
];

const INDUSTRIES = [
  'SaaS',
  'Artificial Intelligence',
  'FinTech',
  'EdTech',
  'Cloud Infrastructure',
  'Healthcare',
  'Consulting',
  'Cybersecurity Firms',
];

const LIKERT_QUESTIONS: Array<{ key: keyof QuestionnaireScores; label: string }> = [
  { key: 'logicalSolving', label: 'I enjoy solving structured, logical, and algorithmic problems.' },
  { key: 'buildingSoftware', label: 'I am excited by designing and building software applications.' },
  { key: 'analyzingData', label: 'I enjoy analyzing datasets, metrics, and statistical patterns.' },
  { key: 'artificialIntelligence', label: 'I want to work with artificial intelligence and machine learning models.' },
  { key: 'creativeDesign', label: 'I prefer creative visual design and crafting intuitive user experiences.' },
  { key: 'peopleLeadership', label: 'I enjoy collaborating closely with people, leading teams, or pitching ideas.' },
  { key: 'academicResearch', label: 'I am interested in deep academic research, proofs, and experimentation.' },
];

export function CareerAssessmentPage() {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [existingDraftId, setExistingDraftId] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  const [academicStream, setAcademicStream] = useState(profile?.department || 'Computer Science');
  const [degree, setDegree] = useState(profile?.degree || 'B.Tech');
  const [yearOfStudy, setYearOfStudy] = useState<number>(profile?.yearOfStudy || 3);
  const [cgpaRange, setCgpaRange] = useState('8.0 - 9.0');
  const [weeklyStudyHours, setWeeklyStudyHours] = useState(12);

  const [technicalSkills, setTechnicalSkills] = useState<string[]>(['Data Structures', 'Git']);
  const [programmingLanguages, setProgrammingLanguages] = useState<string[]>(['Python']);
  const [softSkills, setSoftSkills] = useState<string[]>(['Communication', 'Problem Solving']);
  const [customSkill, setCustomSkill] = useState('');

  const [interests, setInterests] = useState<string[]>(['Software Development']);
  const [workEnvironment, setWorkEnvironment] = useState('Product Tech Team');
  const [problemSolvingStyle, setProblemSolvingStyle] = useState('Analytical & Mathematical');
  const [preferredIndustries, setPreferredIndustries] = useState<string[]>(['SaaS', 'Artificial Intelligence']);
  const [learningPreference, setLearningPreference] = useState('Hands-On Projects');
  const [improvementAreas, setImprovementAreas] = useState<string[]>(['System Design', 'Interview Practice']);
  const [careerGoals, setCareerGoals] = useState('');

  const [scores, setScores] = useState<QuestionnaireScores>({
    logicalSolving: 4,
    buildingSoftware: 4,
    analyzingData: 3,
    artificialIntelligence: 4,
    creativeDesign: 3,
    peopleLeadership: 3,
    academicResearch: 3,
  });

  useEffect(() => {
    if (!firebaseUser) return;
    listCareerAssessments(firebaseUser.uid)
      .then((list) => {
        const latest = list[0];
        if (!latest) return;
        if (latest.status === 'draft') setExistingDraftId(latest.id);
        setAcademicStream(latest.academicStream || academicStream);
        setDegree(latest.degree || degree);
        setYearOfStudy(latest.yearOfStudy || 3);
        setCgpaRange(latest.cgpaRange || '8.0 - 9.0');
        setWeeklyStudyHours(latest.weeklyStudyHours || 12);
        if (latest.technicalSkills?.length) setTechnicalSkills(latest.technicalSkills);
        if (latest.programmingLanguages?.length) setProgrammingLanguages(latest.programmingLanguages);
        if (latest.softSkills?.length) setSoftSkills(latest.softSkills);
        if (latest.interests?.length) setInterests(latest.interests);
        if (latest.workEnvironment) setWorkEnvironment(latest.workEnvironment);
        if (latest.problemSolvingStyle) setProblemSolvingStyle(latest.problemSolvingStyle);
        if (latest.preferredIndustries?.length) setPreferredIndustries(latest.preferredIndustries);
        if (latest.learningPreference) setLearningPreference(latest.learningPreference);
        if (latest.improvementAreas?.length) setImprovementAreas(latest.improvementAreas);
        if (latest.careerGoals) setCareerGoals(latest.careerGoals);
        if (latest.questionnaireScores) setScores(latest.questionnaireScores);
      })
      .catch(() => {});
  }, [firebaseUser]);

  const toggleItem = (list: string[], setList: (v: string[]) => void, value: string) => {
    setList(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const buildPayload = (status: 'draft' | 'completed') => ({
    userId: firebaseUser!.uid,
    academicStream,
    degree,
    yearOfStudy,
    cgpaRange,
    technicalSkills,
    programmingLanguages,
    softSkills,
    interests,
    workEnvironment,
    problemSolvingStyle,
    careerGoals,
    preferredIndustries,
    learningPreference,
    improvementAreas,
    weeklyStudyHours,
    questionnaireScores: scores,
    status,
  });

  const handleSaveDraft = async () => {
    if (!firebaseUser) return;
    setSavingDraft(true);
    try {
      const id = await saveCareerAssessment(buildPayload('draft'), existingDraftId);
      setExistingDraftId(id);
      notify('Progress saved', 'Your assessment draft has been saved.', 'success');
    } catch (err) {
      notify(
        'Save failed',
        err instanceof Error ? err.message : 'Unable to save assessment draft.',
        'error',
      );
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSubmitAssessment = async () => {
    if (!firebaseUser) return;
    setSubmitting(true);
    try {
      const payload = buildPayload('completed');
      const assessmentId = await saveCareerAssessment(payload, existingDraftId);
      const result = await generateCareerRecommendationsApi(payload);

      await saveCareerRecommendations(
        result.matches.map((m) => ({
          userId: firebaseUser.uid,
          assessmentId,
          careerTitle: m.careerTitle,
          overview: m.overview,
          estimatedCompatibility: m.estimatedCompatibility,
          matchingSkills: m.matchingSkills,
          missingSkills: m.missingSkills,
          qualifications: m.qualifications,
          technologies: m.technologies,
          certifications: m.certifications,
          learningResources: m.learningResources,
          entryRoles: m.entryRoles,
          industries: m.industries,
          growthOutlook: m.growthOutlook,
          rationale: m.rationale,
          roadmapPhases: m.roadmapPhases,
          saved: false,
        })),
      );

      await createNotification({
        userId: firebaseUser.uid,
        title: 'Career Assessment Completed',
        body: `Top estimated match: ${result.matches[0]?.careerTitle || 'Generated'} (${result.matches[0]?.estimatedCompatibility ?? 0}%).`,
        category: 'Career',
        link: '/career',
        read: false,
      });

      notify('Recommendations ready', 'Your career matches and 7-phase roadmaps are live.', 'success');
      navigate('/career');
    } catch (err) {
      notify(
        'Assessment submission failed',
        err instanceof Error ? err.message : 'Could not generate career matches.',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            AI Career Assessment
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Step {step} of 4 · Multi-dimensional skill, interest, and learning pace profile
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={savingDraft}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111A2E] hover:bg-[#16213A] border border-slate-400/20 text-xs font-medium text-[#C4B5FD] self-start"
        >
          <Save className="w-3.5 h-3.5" />
          {savingDraft ? 'Saving...' : 'Save Progress'}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="grid grid-cols-4 gap-2">
        {[
          '01. Academics',
          '02. Skills',
          '03. Preferences',
          '04. Questionnaire',
        ].map((label, idx) => {
          const active = step === idx + 1;
          const done = step > idx + 1;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx + 1)}
              className={`text-left p-3 rounded-xl border transition-colors ${
                active
                  ? 'bg-[#16213A] border-[#8B5CF6] text-[#F8FAFC]'
                  : done
                    ? 'bg-[#111A2E] border-[#22C55E]/40 text-[#22C55E]'
                    : 'bg-[#111A2E] border-slate-400/15 text-[#94A3B8]'
              }`}
            >
              <p className="text-xs font-medium truncate">{label}</p>
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="rounded-2xl bg-[#111A2E] border border-slate-400/15 p-6 sm:p-8 space-y-6">
        {step === 1 && (
          <div className="space-y-5">
            <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
              Academic Background &amp; Study Capacity
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1.5">Academic Stream</label>
                <select
                  value={academicStream}
                  onChange={(e) => setAcademicStream(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="AI & Data Science">AI &amp; Data Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Business & Management">Business &amp; Management</option>
                  <option value="Design">Design</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1.5">Degree &amp; Specialization</label>
                <input
                  type="text"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1.5">Current Year of Study</label>
                <select
                  value={yearOfStudy}
                  onChange={(e) => setYearOfStudy(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                  <option value={5}>Postgraduate</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1.5">
                  Academic Performance (Voluntary CGPA Range)
                </label>
                <select
                  value={cgpaRange}
                  onChange={(e) => setCgpaRange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
                >
                  <option value="9.0+">9.0+ CGPA</option>
                  <option value="8.0 - 9.0">8.0 – 9.0 CGPA</option>
                  <option value="7.0 - 8.0">7.0 – 8.0 CGPA</option>
                  <option value="Below 7.0">Below 7.0 CGPA</option>
                  <option value="Prefer not to share">Prefer not to share</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-[#94A3B8] mb-2">
                <span>Weekly Self-Study Hours Available for Career Roadmap</span>
                <span className="font-mono text-[#22D3EE] tabular-nums">{weeklyStudyHours} hrs/week</span>
              </div>
              <input
                type="range"
                min={4}
                max={35}
                value={weeklyStudyHours}
                onChange={(e) => setWeeklyStudyHours(Number(e.target.value))}
                className="w-full accent-[#8B5CF6]"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
              Technical, Programming &amp; Soft Skills
            </h3>

            <div>
              <p className="text-xs text-[#94A3B8] mb-2">Technical Skills</p>
              <div className="flex flex-wrap gap-2">
                {TECHNICAL_SKILLS.map((sk) => {
                  const active = technicalSkills.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleItem(technicalSkills, setTechnicalSkills, sk)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                        active
                          ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-[#F8FAFC]'
                          : 'bg-[#0B1020] border-slate-400/20 text-[#94A3B8]'
                      }`}
                    >
                      {active && <Check className="w-3 h-3 text-[#C4B5FD]" />}
                      {sk}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  placeholder="Add custom technical skill..."
                  className="flex-1 px-3 py-2 rounded-lg bg-[#0B1020] border border-slate-400/20 text-xs text-[#F8FAFC]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customSkill.trim() && !technicalSkills.includes(customSkill.trim())) {
                      setTechnicalSkills([...technicalSkills, customSkill.trim()]);
                      setCustomSkill('');
                    }
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#16213A] border border-slate-400/20 text-xs text-[#F8FAFC]"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs text-[#94A3B8] mb-2">Programming Languages Known</p>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => {
                  const active = programmingLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleItem(programmingLanguages, setProgrammingLanguages, lang)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                        active
                          ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                          : 'bg-[#0B1020] border-slate-400/20 text-[#94A3B8]'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs text-[#94A3B8] mb-2">Non-Technical &amp; Collaboration Strengths</p>
              <div className="flex flex-wrap gap-2">
                {SOFT_SKILLS.map((sk) => {
                  const active = softSkills.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleItem(softSkills, setSoftSkills, sk)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                        active
                          ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-[#F8FAFC]'
                          : 'bg-[#0B1020] border-slate-400/20 text-[#94A3B8]'
                      }`}
                    >
                      {sk}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
              Interests, Work Environment &amp; Career Goals
            </h3>

            <div>
              <p className="text-xs text-[#94A3B8] mb-2">Areas of Interest</p>
              <div className="flex flex-wrap gap-2">
                {INTEREST_AREAS.map((area) => {
                  const active = interests.includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleItem(interests, setInterests, area)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                        active
                          ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-[#F8FAFC]'
                          : 'bg-[#0B1020] border-slate-400/20 text-[#94A3B8]'
                      }`}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1.5">
                  Preferred Work Environment
                </label>
                <select
                  value={workEnvironment}
                  onChange={(e) => setWorkEnvironment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
                >
                  <option value="Product Tech Team">Product Tech Team</option>
                  <option value="Fast-Paced Startup">Fast-Paced Startup</option>
                  <option value="Research & Engineering Lab">Research &amp; Engineering Lab</option>
                  <option value="Enterprise Engineering">Enterprise Engineering</option>
                  <option value="Hybrid Collaborative">Hybrid Collaborative</option>
                  <option value="Design Studio">Design Studio</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1.5">
                  Problem-Solving Style
                </label>
                <select
                  value={problemSolvingStyle}
                  onChange={(e) => setProblemSolvingStyle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
                >
                  <option value="Analytical & Mathematical">Analytical &amp; Mathematical</option>
                  <option value="System Building & Prototyping">System Building &amp; Prototyping</option>
                  <option value="Visual & Creative">Visual &amp; Creative</option>
                  <option value="Human-Centered & Empathetic">Human-Centered &amp; Empathetic</option>
                  <option value="Experimental & Iterative">Experimental &amp; Iterative</option>
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs text-[#94A3B8] mb-2">Preferred Industries</p>
              <div className="flex flex-wrap gap-2">
                {INDUSTRIES.map((ind) => {
                  const active = preferredIndustries.includes(ind);
                  return (
                    <button
                      key={ind}
                      type="button"
                      onClick={() => toggleItem(preferredIndustries, setPreferredIndustries, ind)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                        active
                          ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                          : 'bg-[#0B1020] border-slate-400/20 text-[#94A3B8]'
                      }`}
                    >
                      {ind}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1.5">Learning Preference</label>
                <select
                  value={learningPreference}
                  onChange={(e) => setLearningPreference(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
                >
                  <option value="Hands-On Projects">Hands-On Projects</option>
                  <option value="Structured Courses">Structured Courses</option>
                  <option value="Documentation & Reading">Documentation &amp; Reading</option>
                  <option value="Peer Workshops">Peer Workshops</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1.5">
                  Areas You Want to Improve
                </label>
                <input
                  type="text"
                  value={improvementAreas.join(', ')}
                  onChange={(e) =>
                    setImprovementAreas(
                      e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    )
                  }
                  placeholder="e.g. System Design, SQL, Public Speaking"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#94A3B8] mb-1.5">
                Career Goals (Optional)
              </label>
              <textarea
                rows={3}
                value={careerGoals}
                onChange={(e) => setCareerGoals(e.target.value)}
                placeholder="e.g. Secure a summer AI engineering internship and build production RAG apps."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-slate-400/20 text-sm text-[#F8FAFC]"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                Interest &amp; Aptitude Questionnaire
              </h3>
              <p className="text-xs text-[#94A3B8] mt-1">
                Rate each statement from 1 (Strongly Disagree) to 5 (Strongly Agree).
              </p>
            </div>

            <div className="divide-y divide-slate-400/15">
              {LIKERT_QUESTIONS.map((q) => (
                <div
                  key={q.key}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <p className="text-sm text-[#F8FAFC] max-w-md">{q.label}</p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((val) => {
                      const active = scores[q.key] === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setScores((prev) => ({ ...prev, [q.key]: val }))}
                          className={`w-9 h-9 rounded-lg font-mono text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white'
                              : 'bg-[#0B1020] border-slate-400/20 text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="pt-6 border-t border-slate-400/15 flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1020] hover:bg-[#16213A] disabled:opacity-40 border border-slate-400/20 text-sm text-[#F8FAFC]"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium"
            >
              Next Step
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitAssessment}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white text-sm font-semibold"
            >
              {submitting ? (
                <span>Computing Career Matches...</span>
              ) : (
                <>
                  <Compass className="w-4 h-4" />
                  <span>Generate Career Recommendations</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
