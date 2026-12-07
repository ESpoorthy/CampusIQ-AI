import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, BrainCircuit, Gamepad2, Layers3, MessageSquareText, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { branches, subjects } from '../data/catalog';
import { listLearningRecords, type LearningRecord } from '../services/learningData';
import { useAuth } from '../../../context/AuthContext';

const shortcuts = [
  {to:'/learning/tutor', title:'Ask AI', detail:'Work through an engineering question step by step.', icon:MessageSquareText},
  {to:'/learning/subjects', title:'Explore subjects', detail:'Browse engineering topics by level and branch.', icon:BookOpen},
  {to:'/learning/games', title:'Learning games', detail:'Practice through four interactive challenges.', icon:Gamepad2},
  {to:'/learning/flashcards', title:'Flashcards', detail:'Review formulas and concepts at your pace.', icon:Layers3},
];
const prompts = ['Explain Bernoulli’s equation with an example','How do I solve a first-order linear ODE?','What is the physical meaning of eigenvalues?'];
export function LearningDashboard() {
  const {firebaseUser} = useAuth(); const [records,setRecords] = useState<LearningRecord[]>([]);
  useEffect(()=>{ if(firebaseUser) void listLearningRecords(firebaseUser.uid).then(setRecords).catch(()=>setRecords([])); },[firebaseUser]);
  const recent = records.filter(r=>r.type==='subject_progress' && r.subject).slice(0,4);
  const activityCount = records.filter(r=>r.type==='activity' || r.type==='game_result').length;
  return <div className="mx-auto max-w-6xl space-y-8 p-5 sm:p-8">
    <section className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-[#171b36] via-[#111A2E] to-[#111A2E] p-7 sm:p-10">
      <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />
      <div className="relative max-w-2xl"><div className="mb-4 flex items-center gap-2 text-sm text-violet-200"><Sparkles size={16}/> Learning Hub</div>
      <h2 className="font-display text-3xl font-bold sm:text-4xl">AI for Engineers</h2>
      <p className="mt-4 leading-7 text-slate-300">Build understanding across engineering disciplines with a step-by-step AI tutor, an organized subject library, interactive practice, and formula flashcards.</p>
      <Link to="/learning/tutor" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-400">Ask an engineering question <ArrowRight size={16}/></Link></div>
    </section>
    <section className="grid gap-4 sm:grid-cols-3">
      {[['Engineering subjects',String(subjects.length),'Across foundational, intermediate, and advanced levels'],['Engineering branches',String(branches.length),'Seven disciplines covered'],['Tools for learning','4','Tutor, games, flashcards, and progress']].map(([label,value,detail])=><article key={label} className="rounded-xl border border-slate-400/15 bg-[#111A2E] p-5"><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></article>)}
    </section>
    <section><div className="mb-4 flex items-end justify-between"><div><h3 className="text-lg font-semibold">Pick up where you left off</h3><p className="mt-1 text-sm text-slate-400">{activityCount ? `${activityCount} learning activities recorded` : 'Your learning activity will appear here as you explore.'}</p></div><Link to="/learning/progress" className="text-sm text-violet-300 hover:text-violet-200">View progress</Link></div>
      {recent.length ? <div className="grid gap-3 sm:grid-cols-2">{recent.map(r=><Link key={r.id} to={`/learning/tutor?subject=${encodeURIComponent(r.subject||'')}`} className="rounded-xl border border-slate-400/15 bg-[#111A2E] p-4 hover:bg-[#16213A]"><span className="text-sm font-medium">{r.subject}</span><span className="mt-2 block text-xs text-slate-400">Recently studied · continue with tutor →</span></Link>)}</div> : <div className="rounded-xl border border-dashed border-slate-400/20 p-6 text-sm text-slate-400">No recently studied subjects yet. Choose a subject to get started.</div>}
    </section>
    <section><h3 className="mb-4 text-lg font-semibold">Learning tools</h3><div className="grid gap-3 sm:grid-cols-2">{shortcuts.map(({to,title,detail,icon:Icon})=><Link key={to} to={to} className="group flex gap-4 rounded-xl border border-slate-400/15 bg-[#111A2E] p-5 transition hover:bg-[#16213A]"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-violet-500/15 text-violet-200"><Icon size={19}/></span><span><span className="font-medium">{title}</span><span className="mt-1 block text-sm text-slate-400">{detail}</span></span><ArrowRight className="ml-auto shrink-0 text-slate-500 group-hover:text-violet-200" size={16}/></Link>)}</div></section>
    <section className="grid gap-5 lg:grid-cols-2"><article className="rounded-xl border border-slate-400/15 bg-[#111A2E] p-5"><div className="mb-4 flex items-center gap-2"><BrainCircuit size={18} className="text-cyan-300"/><h3 className="font-semibold">Questions to explore</h3></div>{prompts.map(p=><Link key={p} to={`/learning/tutor?question=${encodeURIComponent(p)}`} className="flex items-center justify-between gap-3 border-t border-slate-400/10 py-3 text-sm text-slate-300 hover:text-white">{p}<ArrowRight size={15} className="shrink-0 text-slate-500"/></Link>)}</article><article className="rounded-xl border border-slate-400/15 bg-[#111A2E] p-5"><h3 className="font-semibold">Mathematics curriculum</h3><p className="mt-1 text-sm text-slate-400">Review the M1–M4 foundation used across engineering subjects.</p><div className="mt-4 grid grid-cols-2 gap-3">{['M1','M2','M3','M4'].map(m=><Link to={`/learning/subjects?query=${m}`} key={m} className="rounded-lg bg-[#16213A] px-4 py-3 text-sm font-medium text-violet-100 hover:bg-violet-500/15">{m} · Engineering Mathematics</Link>)}</div></article></section>
  </div>;
}
