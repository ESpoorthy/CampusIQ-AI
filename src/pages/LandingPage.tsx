import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpenCheck,
  ChevronDown,
  Compass,
  FileSearch,
  GraduationCap,
  LifeBuoy,
  MessageSquare,
  Moon,
  Shield,
  Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const HERO_IMG = '/src/assets/images/hero_campusiq_platform_1796632983205.jpg';
const AI_ADVISOR_IMG = '/src/assets/images/feature_ai_advisor_1796632982913.jpg';
const CAREER_COMPASS_IMG = '/src/assets/images/feature_career_compass_1796632983392.jpg';
const AVATAR_STUDENT = '/src/assets/images/avatar_student_maya_1796632983537.jpg';
const AVATAR_FACULTY = '/src/assets/images/avatar_faculty_david_1796632983667.jpg';

const FAQS = [
  {
    q: 'How does CampusIQ keep chatbot answers accurate to our college policies?',
    a: 'CampusIQ uses Retrieval-Augmented Generation (RAG) powered by Gemini. Answers are grounded strictly in verified institutional handbooks, notices, and academic calendars uploaded by college administrators, with direct source citations shown on every reply.',
  },
  {
    q: 'What happens if an answer is not in the verified knowledge base?',
    a: 'CampusIQ never invents exam dates, fee structures, or faculty phone numbers. When information is missing from verified documents, it explicitly states that the detail is unavailable and directs you to the relevant campus office or Support Ticket queue.',
  },
  {
    q: 'Are the Career Compatibility Scores guaranteed job predictions?',
    a: 'No. Compatibility percentages are transparent, estimated alignment scores calculated from your academic background, technical skills, and stated interests. They help you prioritize learning gaps and build a structured 7-phase study roadmap.',
  },
  {
    q: 'Who can upload documents or manage announcements and student tickets?',
    a: 'CampusIQ enforces role-based access control across Student, Faculty, and Admin accounts. Only verified Administrators can manage the AI knowledge base and user roles, while Faculty and Admins collaborate on announcements, resources, and support tickets.',
  },
];

export function LandingPage() {
  const { firebaseUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const primaryDestination = firebaseUser ? '/dashboard' : '/auth';

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#0B1020]/90 backdrop-blur-md border-b border-slate-400/15">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            CampusIQ
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94A3B8]">
            <a
              href="#capabilities"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#stories"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Campus Stories
            </a>
            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href="#faq"
                className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
              >
                FAQ
              </a>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg bg-[#111A2E] hover:bg-[#16213A] border border-slate-400/20 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors shrink-0"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-[#8B5CF6]" aria-hidden="true" />
                )}
              </button>
            </div>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="md:hidden p-2 rounded-lg bg-[#111A2E] hover:bg-[#16213A] border border-slate-400/20 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[#8B5CF6]" aria-hidden="true" />
              )}
            </button>
            <Link
              to={primaryDestination}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>{firebaseUser ? 'Open Workspace' : 'Get Started'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <section className="max-w-[1280px] mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-xs font-medium tracking-wide text-[#C4B5FD] mb-4">
              Academic Intelligence · Student Services · Career Guidance
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#F8FAFC] text-balance">
              Your Campus. Your Future. One Intelligent Companion.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#94A3B8] leading-relaxed max-w-xl">
              Meet your AI-powered college assistant. Get instant academic support, explore
              opportunities, access campus information, and discover your ideal career path.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={primaryDestination}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href="#capabilities"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111A2E] hover:bg-[#16213A] border border-slate-400/20 text-[#F8FAFC] text-sm font-medium transition-colors whitespace-nowrap"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-10 pt-8 border-t border-slate-400/15 grid grid-cols-3 gap-6">
              <div>
                <p className="font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">RAG</p>
                <p className="text-xs text-[#94A3B8] mt-1">Citation-backed campus Q&amp;A</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-[#22D3EE] tabular-nums">
                  15 Paths
                </p>
                <p className="text-xs text-[#94A3B8] mt-1">Hybrid career match models</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-[#C4B5FD] tabular-nums">
                  3 Roles
                </p>
                <p className="text-xs text-[#94A3B8] mt-1">Student, Faculty &amp; Admin</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#111A2E] border border-slate-400/15 min-h-[380px] lg:min-h-[480px] flex flex-col justify-end"
          >
            {!heroImgFailed ? (
              <img
                src={HERO_IMG}
                alt="Modern university research and innovation commons"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#16213A] via-[#111A2E] to-[#0B1020]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/65 to-transparent" />

            {/* Clean workspace preview overlay */}
            <div className="relative z-10 p-6 sm:p-8 space-y-4">
              <div className="rounded-xl bg-[#111A2E]/95 backdrop-blur-md border border-slate-400/20 p-4">
                <p className="text-xs text-[#22D3EE] font-medium mb-1">
                  Sample Grounded Query · Academic Handbook
                </p>
                <p className="text-sm font-medium text-[#F8FAFC]">
                  &ldquo;What is the minimum attendance requirement for semester exams?&rdquo;
                </p>
                <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
                  Students must maintain 75% aggregate attendance per course. Medical condonation
                  between 65%–74% requires Academic Office documentation.
                </p>
                <p className="text-[11px] font-mono text-[#C4B5FD] mt-2">
                  Source: Campus Academic Handbook · Confidence: High
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#111A2E]/95 backdrop-blur-md border border-slate-400/20 p-3.5">
                  <p className="text-xs text-[#94A3B8]">Sample Top Career Match</p>
                  <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5">AI Engineer</p>
                  <p className="text-xs font-mono text-[#22C55E] mt-1 tabular-nums">
                    86% Est. Compatibility
                  </p>
                </div>
                <div className="rounded-xl bg-[#111A2E]/95 backdrop-blur-md border border-slate-400/20 p-3.5">
                  <p className="text-xs text-[#94A3B8]">Support Desk Workflow</p>
                  <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5">
                    Transcript Verification
                  </p>
                  <p className="text-xs text-[#C4B5FD] mt-1">Status: Under Review</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Capabilities Bento Grid */}
      <section
        id="capabilities"
        className="max-w-[1280px] mx-auto px-6 py-20 border-t border-slate-400/15"
      >
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#22D3EE] mb-2">Core Platform Systems</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC] text-balance">
            Three integrated engines built for academic clarity and career readiness.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: AI College Assistant (2 columns) */}
          <div className="lg:col-span-2 rounded-2xl bg-[#111A2E] border border-slate-400/15 overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-[#C4B5FD] mb-4">
                  <MessageSquare className="w-5 h-5" aria-hidden="true" />
                  <span className="text-xs font-medium">01. AI College Assistant</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                  Verified campus answers without guesswork
                </h3>
                <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed">
                  Query institutional handbooks, attendance rules, exam schedules, scholarships,
                  hostel rules, and placement procedures. Every response cites official uploaded
                  documents and flags missing records instead of fabricating policies.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-400/15 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#94A3B8]">
                <span>PDF, DOCX &amp; TXT Ingestion</span>
                <span aria-hidden="true">·</span>
                <span>Semantic Vector Search</span>
                <span aria-hidden="true">·</span>
                <span>Markdown &amp; Citations</span>
              </div>
            </div>
            <div className="md:col-span-5 min-h-[220px] bg-[#0B1020]">
              <img
                src={AI_ADVISOR_IMG}
                alt="Semantic knowledge graph visualization"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Card 2: Smart Student Services (1 column) */}
          <div className="rounded-2xl bg-[#111A2E] border border-slate-400/15 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-[#22D3EE] mb-4">
                <LifeBuoy className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-medium">02. Smart Student Services</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                Centralized academic &amp; desk workflows
              </h3>
              <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed">
                Track course attendance, read targeted announcements, register for hackathons and
                placement drives, access question papers, and resolve administrative requests
                through tracked support tickets.
              </p>
            </div>
            <ul className="mt-6 space-y-2.5 text-xs text-[#94A3B8] border-t border-slate-400/15 pt-4">
              <li className="flex items-center gap-2">
                <BookOpenCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
                <span>Verified attendance &amp; exam calendar</span>
              </li>
              <li className="flex items-center gap-2">
                <FileSearch className="w-4 h-4 text-[#C4B5FD] shrink-0" />
                <span>Searchable subject notes &amp; papers</span>
              </li>
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#22D3EE] shrink-0" />
                <span>Department-routed ticket lifecycle</span>
              </li>
            </ul>
          </div>

          {/* Card 3: AI Career Navigator (Full 3 columns split) */}
          <div className="lg:col-span-3 rounded-2xl bg-[#111A2E] border border-slate-400/15 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 min-h-[240px] bg-[#0B1020]">
              <img
                src={CAREER_COMPASS_IMG}
                alt="Ascending career trajectory architecture"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <div className="flex items-center gap-2.5 text-[#22C55E] mb-4">
                <Compass className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-medium">03. AI Career Navigator</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F8FAFC]">
                Explainable skill-gap analysis &amp; 7-phase learning roadmaps
              </h3>
              <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed max-w-2xl">
                Complete a structured multi-dimensional assessment covering your degree, coding
                skills, interests, and study pace. Our hybrid scoring engine pairs rule-based skill
                matching with Gemini explanations to produce estimated compatibility scores and
                customizable week-by-week roadmaps.
              </p>
              <div className="mt-6 flex flex-wrap gap-6 text-xs text-[#94A3B8]">
                <span>15+ Industry Career Profiles</span>
                <span aria-hidden="true">·</span>
                <span>Missing Skill Gap Detection</span>
                <span aria-hidden="true">·</span>
                <span>Interactive Milestone Tracking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="max-w-[1280px] mx-auto px-6 py-20 border-t border-slate-400/15">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#C4B5FD] mb-2">How It Works</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC]">
            From campus onboarding to career clarity in three steps.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01. Connect',
              title: 'Access your personalized workspace',
              body: 'Sign in with your university account, confirm your department, degree, and semester, and unlock role-appropriate tools.',
            },
            {
              step: '02. Discover',
              title: 'Ask questions and explore opportunities',
              body: 'Query the verified RAG campus assistant, check upcoming hackathons and placement drives, or log a department support request.',
            },
            {
              step: '03. Grow',
              title: 'Follow tailored career roadmaps',
              body: 'Complete your multi-step career assessment to uncover skill gaps, compare top career tracks, and track phase milestones.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl bg-[#111A2E] border border-slate-400/15 p-6 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-sm font-medium text-[#22D3EE] mb-3">{item.step}</p>
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">{item.title}</h3>
                <p className="mt-2.5 text-sm text-[#94A3B8] leading-relaxed">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Campus Stories */}
      <section id="stories" className="max-w-[1280px] mx-auto px-6 py-20 border-t border-slate-400/15">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#22D3EE] mb-2">Sample Campus Stories</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC]">
              Built for students, faculty advisors, and campus administrators.
            </h2>
          </div>
          <p className="text-xs text-[#94A3B8]">
            Illustrative sample personas demonstrating platform workflows
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#111A2E] border border-slate-400/15 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <p className="text-sm sm:text-base text-[#F8FAFC] leading-relaxed">
              &ldquo;Before finals, I used to search across four PDFs and email chains for
              condonation rules and ML study notes. Having citation-backed handbook answers and my
              7-phase ML roadmap in one workspace saved hours every week.&rdquo;
            </p>
            <div className="flex items-center gap-4 pt-4 border-t border-slate-400/15">
              <img
                src={AVATAR_STUDENT}
                alt="Ananya Reddy sample student portrait"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-400/20"
              />
              <div>
                <p className="text-sm font-semibold text-[#F8FAFC]">
                  Ananya Reddy · Sample Student Story
                </p>
                <p className="text-xs text-[#94A3B8]">
                  3rd Year B.Tech, AI &amp; Data Science
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111A2E] border border-slate-400/15 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <p className="text-sm sm:text-base text-[#F8FAFC] leading-relaxed">
              &ldquo;Routine policy questions dropped as soon as we uploaded the official R22
              academic regulations into the Knowledge Base, letting faculty focus directly on
              mentorship and complex student tickets.&rdquo;
            </p>
            <div className="flex items-center gap-4 pt-4 border-t border-slate-400/15">
              <img
                src={AVATAR_FACULTY}
                alt="Dr. Eleanor Brooks sample faculty portrait"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-400/20"
              />
              <div>
                <p className="text-sm font-semibold text-[#F8FAFC]">
                  Dr. Eleanor Brooks · Sample Faculty Story
                </p>
                <p className="text-xs text-[#94A3B8]">
                  Faculty Advisor, Computer Science &amp; Engineering
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="max-w-[960px] mx-auto px-6 py-20 border-t border-slate-400/15">
        <div className="mb-10">
          <p className="text-xs font-medium text-[#C4B5FD] mb-2">Frequently Asked Questions</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC]">
            Clarity on AI grounding, data privacy, and governance.
          </h2>
        </div>

        <div className="divide-y divide-slate-400/15 rounded-2xl bg-[#111A2E] border border-slate-400/15">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-medium text-[#F8FAFC]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#94A3B8] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#C4B5FD]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-400/15 bg-[#0B1020]">
        <div className="max-w-[1280px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-[#8B5CF6]" aria-hidden="true" />
              <span className="font-display font-semibold text-[#F8FAFC]">CampusIQ</span>
            </div>
            <p className="text-xs text-[#94A3B8] mt-1.5">
              Intelligent College Assistant, Student Assistance &amp; Career Navigator.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#94A3B8]">
            <a href="#capabilities" className="hover:text-[#F8FAFC] transition-colors">
              Capabilities
            </a>
            <a href="#workflow" className="hover:text-[#F8FAFC] transition-colors">
              How It Works
            </a>
            <a href="#faq" className="hover:text-[#F8FAFC] transition-colors">
              FAQ
            </a>
            <Link to={primaryDestination} className="text-[#C4B5FD] hover:text-[#F8FAFC]">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
