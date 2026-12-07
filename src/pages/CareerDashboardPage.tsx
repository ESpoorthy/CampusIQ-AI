import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  Bookmark,
  BookmarkCheck,
  CheckSquare,
  Compass,
  Info,
  RefreshCw,
  Square,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  listCareerAssessments,
  listCareerRecommendations,
  updateCareerRecommendationProgress,
} from '../services/firestoreData';
import { CardGridSkeleton, EmptyState } from '../components/LoadingSkeleton';
import type { CareerAssessment, CareerRecommendation } from '../types/campusiq';

export function CareerDashboardPage() {
  const { firebaseUser } = useAuth();
  const { theme } = useTheme();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);
  const [assessments, setAssessments] = useState<CareerAssessment[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'explore' | 'compare' | 'saved'>('explore');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [recs, assess] = await Promise.all([
        listCareerRecommendations(firebaseUser.uid),
        listCareerAssessments(firebaseUser.uid),
      ]);
      setRecommendations(recs);
      setAssessments(assess);
      if (recs.length > 0 && !selectedId) {
        setSelectedId(recs[0].id);
        setCompareIds(recs.slice(0, 2).map((r) => r.id));
      }
    } catch (err) {
      notify(
        'Career data error',
        err instanceof Error ? err.message : 'Could not load career recommendations.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [firebaseUser]);

  const latestAssessmentId = assessments.find((a) => a.status === 'completed')?.id;
  const currentBatch = useMemo(() => {
    if (!latestAssessmentId) return recommendations;
    const matched = recommendations.filter((r) => r.assessmentId === latestAssessmentId);
    return matched.length ? matched : recommendations;
  }, [recommendations, latestAssessmentId]);

  const displayedList = useMemo(() => {
    if (viewMode === 'saved') {
      return recommendations.filter((r) => r.saved);
    }
    return currentBatch;
  }, [viewMode, recommendations, currentBatch]);

  const selectedCareer =
    recommendations.find((r) => r.id === selectedId) ?? displayedList[0] ?? null;

  const chartData = useMemo(
    () =>
      currentBatch.map((r) => ({
        name: r.careerTitle.length > 18 ? `${r.careerTitle.slice(0, 16)}…` : r.careerTitle,
        score: r.estimatedCompatibility,
      })),
    [currentBatch],
  );

  const handleToggleSave = async (rec: CareerRecommendation) => {
    const nextSaved = !rec.saved;
    try {
      await updateCareerRecommendationProgress({
        recId: rec.id,
        saved: nextSaved,
      });
      setRecommendations((prev) =>
        prev.map((r) => (r.id === rec.id ? { ...r, saved: nextSaved } : r)),
      );
      notify(nextSaved ? 'Career path saved' : 'Removed from saved', rec.careerTitle, 'info');
    } catch (err) {
      notify(
        'Save failed',
        err instanceof Error ? err.message : 'Unable to update saved status.',
        'error',
      );
    }
  };

  const handleToggleStep = async (rec: CareerRecommendation, phaseIdx: number, itemId: string) => {
    const nextPhases = rec.roadmapPhases.map((phase, idx) => {
      if (idx !== phaseIdx) return phase;
      return {
        ...phase,
        items: phase.items.map((item) =>
          item.id === itemId ? { ...item, completed: !item.completed } : item,
        ),
      };
    });

    setRecommendations((prev) =>
      prev.map((r) => (r.id === rec.id ? { ...r, roadmapPhases: nextPhases } : r)),
    );

    try {
      await updateCareerRecommendationProgress({
        recId: rec.id,
        roadmapPhases: nextPhases,
      });
    } catch (err) {
      notify(
        'Progress sync failed',
        err instanceof Error ? err.message : 'Could not update milestone.',
        'error',
      );
    }
  };

  if (loading) {
    return <CardGridSkeleton count={3} />;
  }

  if (recommendations.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            AI Career Navigator
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Discover compatible career tracks, skill gaps, and customizable 7-phase study roadmaps.
          </p>
        </div>
        <EmptyState
          icon={Compass}
          title="Complete your Career Assessment to unlock matches"
          description="Our hybrid recommendation engine evaluates your academic background, technical skills, interests, and study pace to build explainable career matches."
          actionLabel="Start Career Assessment"
          onAction={() => navigate('/career/assessment')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Career Exploration &amp; Roadmaps
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Compare top matches, inspect skill gaps, and customize your 7-phase learning plan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#111A2E] border border-slate-400/15">
            {(
              [
                ['explore', 'Matches & Roadmaps'],
                ['compare', 'Compare Paths'],
                ['saved', `Saved (${recommendations.filter((r) => r.saved).length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setViewMode(id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === id ? 'bg-[#8B5CF6] text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <Link
            to="/career/assessment"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#16213A] hover:bg-[#1E2B4A] border border-slate-400/20 text-xs font-medium text-[#F8FAFC] whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#22D3EE]" />
            Retake Assessment
          </Link>
        </div>
      </div>

      {/* Explicit Estimated Score Disclaimer */}
      <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 px-4 py-3 flex items-start gap-2.5 text-xs text-[#94A3B8]">
        <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#F8FAFC]">Important Notice:</strong> Compatibility percentages are{' '}
          <strong className="text-[#C4B5FD]">estimated compatibility scores</strong> derived from
          your stated skills, interests, and academic background. They are not scientifically
          validated predictions or guarantees of employment.
        </span>
      </div>

      {viewMode === 'compare' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {currentBatch.map((r) => {
              const checked = compareIds.includes(r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setCompareIds((prev) =>
                      prev.includes(r.id)
                        ? prev.filter((x) => x !== r.id)
                        : [...prev.slice(-2), r.id],
                    );
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs border ${
                    checked
                      ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-[#F8FAFC]'
                      : 'bg-[#111A2E] border-slate-400/15 text-[#94A3B8]'
                  }`}
                >
                  {r.careerTitle} ({r.estimatedCompatibility}%)
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recommendations
              .filter((r) => compareIds.includes(r.id))
              .map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-5 space-y-4"
                >
                  <div>
                    <p className="font-mono text-xs text-[#22D3EE] tabular-nums">
                      Est. Compatibility: {rec.estimatedCompatibility}%
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#F8FAFC] mt-1">
                      {rec.careerTitle}
                    </h3>
                  </div>
                  <div className="text-xs space-y-2 border-t border-slate-400/15 pt-3">
                    <p>
                      <span className="text-[#22C55E] font-medium">Matching Skills:</span>{' '}
                      <span className="text-[#94A3B8]">
                        {rec.matchingSkills.join(', ') || 'Foundational track'}
                      </span>
                    </p>
                    <p>
                      <span className="text-amber-400 font-medium">Skill Gaps:</span>{' '}
                      <span className="text-[#94A3B8]">
                        {rec.missingSkills.join(', ') || 'None'}
                      </span>
                    </p>
                    <p>
                      <span className="text-[#C4B5FD] font-medium">Entry Roles:</span>{' '}
                      <span className="text-[#94A3B8]">{rec.entryRoles.join(', ')}</span>
                    </p>
                    <p>
                      <span className="text-[#F8FAFC] font-medium">Core Stack:</span>{' '}
                      <span className="text-[#94A3B8]">{rec.technologies.join(', ')}</span>
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 4 cols: Chart + Match List */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-4">
              <p className="text-xs font-medium text-[#94A3B8] mb-3">
                Estimated Compatibility Comparison (%)
              </p>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                    <XAxis type="number" domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      stroke="#94A3B8"
                      fontSize={11}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#0B1020' : '#FFFFFF',
                        borderColor:
                          theme === 'dark' ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.15)',
                        color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-2.5">
              {displayedList.length === 0 ? (
                <p className="text-sm text-[#94A3B8] p-4 rounded-xl bg-[#111A2E] border border-slate-400/15">
                  No saved career paths yet.
                </p>
              ) : (
                displayedList.map((rec) => {
                  const active = selectedCareer?.id === rec.id;
                  const totalSteps = rec.roadmapPhases.reduce((s, p) => s + p.items.length, 0);
                  const doneSteps = rec.roadmapPhases.reduce(
                    (s, p) => s + p.items.filter((i) => i.completed).length,
                    0,
                  );
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => setSelectedId(rec.id)}
                      className={`w-full text-left rounded-xl bg-[#111A2E] border p-4 transition-colors ${
                        active
                          ? 'border-[#8B5CF6]'
                          : 'border-slate-400/15 hover:border-slate-400/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[#22D3EE] tabular-nums">
                          {rec.estimatedCompatibility}% Est. Match
                        </span>
                        <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                          {doneSteps}/{totalSteps} steps
                        </span>
                      </div>
                      <p className="font-display text-base font-semibold text-[#F8FAFC] mt-1">
                        {rec.careerTitle}
                      </p>
                      <p className="text-xs text-[#94A3B8] mt-1 line-clamp-2">{rec.overview}</p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right 8 cols: Detailed Breakdown + 7-Phase Roadmap */}
          <div className="lg:col-span-8 space-y-6">
            {selectedCareer && (
              <>
                <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-[#22D3EE] tabular-nums">
                        Estimated Compatibility Score: {selectedCareer.estimatedCompatibility}%
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#F8FAFC] mt-1">
                        {selectedCareer.careerTitle}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleSave(selectedCareer)}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B1020] hover:bg-[#16213A] border border-slate-400/20 text-xs font-medium text-[#F8FAFC]"
                    >
                      {selectedCareer.saved ? (
                        <>
                          <BookmarkCheck className="w-4 h-4 text-[#22C55E]" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4 text-[#C4B5FD]" />
                          Save Path
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-[#94A3B8] leading-relaxed">
                    {selectedCareer.overview}
                  </p>

                  {/* Explainable Rationale */}
                  <div className="p-4 rounded-xl bg-[#0B1020] border border-slate-400/15">
                    <p className="text-xs font-medium text-[#C4B5FD] mb-1">
                      Why You Received This Recommendation
                    </p>
                    <p className="text-sm text-[#F8FAFC] leading-relaxed">
                      {selectedCareer.rationale}
                    </p>
                  </div>

                  {/* Skill Gap Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 rounded-xl bg-[#0B1020] border border-slate-400/15">
                      <p className="text-xs font-medium text-[#22C55E] mb-2">Matching Skills</p>
                      <p className="text-xs text-[#F8FAFC] leading-relaxed">
                        {selectedCareer.matchingSkills.length
                          ? selectedCareer.matchingSkills.join(' · ')
                          : 'Aligned with your foundational interests'}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#0B1020] border border-slate-400/15">
                      <p className="text-xs font-medium text-amber-400 mb-2">
                        Priority Skill Gaps to Build
                      </p>
                      <p className="text-xs text-[#F8FAFC] leading-relaxed">
                        {selectedCareer.missingSkills.length
                          ? selectedCareer.missingSkills.join(' · ')
                          : 'All baseline skills covered'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#94A3B8] pt-2 border-t border-slate-400/15">
                    <div>
                      <p className="text-[#F8FAFC] font-medium mb-1">Relevant Technologies</p>
                      <p>{selectedCareer.technologies.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="text-[#F8FAFC] font-medium mb-1">Entry-Level Roles</p>
                      <p>{selectedCareer.entryRoles.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="text-[#F8FAFC] font-medium mb-1">Suggested Certifications</p>
                      <p>{selectedCareer.certifications.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="text-[#F8FAFC] font-medium mb-1">Industries &amp; Growth</p>
                      <p>
                        {selectedCareer.industries.join(', ')} — {selectedCareer.growthOutlook}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 7-Phase Personalized Learning Roadmap */}
                <div className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 space-y-5">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-400/15 pb-4">
                    <div>
                      <h4 className="font-display text-lg font-semibold text-[#F8FAFC]">
                        Personalized 7-Phase Learning Roadmap
                      </h4>
                      <p className="text-xs text-[#94A3B8] mt-0.5">
                        Click milestones to track your progress; estimated durations scale to your
                        weekly study pace.
                      </p>
                    </div>
                    <Award className="w-5 h-5 text-[#22D3EE] shrink-0" />
                  </div>

                  <div className="space-y-4">
                    {selectedCareer.roadmapPhases.map((phase, pIdx) => (
                      <div
                        key={phase.phase}
                        className="rounded-xl bg-[#0B1020] border border-slate-400/15 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h5 className="font-display text-sm font-semibold text-[#F8FAFC]">
                            {phase.phase}: {phase.title}
                          </h5>
                          <span className="font-mono text-xs text-[#C4B5FD] tabular-nums">
                            ~{phase.estimatedWeeks} wk{phase.estimatedWeeks === 1 ? '' : 's'}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {phase.items.map((step) => (
                            <button
                              key={step.id}
                              type="button"
                              onClick={() => handleToggleStep(selectedCareer, pIdx, step.id)}
                              className="w-full flex items-center gap-2.5 text-left text-xs sm:text-sm py-1 hover:text-[#C4B5FD] transition-colors"
                            >
                              {step.completed ? (
                                <CheckSquare className="w-4 h-4 text-[#22C55E] shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-[#94A3B8] shrink-0" />
                              )}
                              <span
                                className={
                                  step.completed ? 'line-through text-[#94A3B8]' : 'text-[#F8FAFC]'
                                }
                              >
                                {step.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
