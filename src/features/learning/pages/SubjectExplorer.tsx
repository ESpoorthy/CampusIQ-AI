import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { branches, mathCurriculum, subjects, type Level } from '../data/catalog';
import { recordLearning } from '../services/learningData';
import { filterSubjects } from '../services/learningLogic';
import { useAuth } from '../../../context/AuthContext';

export function SubjectExplorer() {
  const [params] = useSearchParams(); const [search,setSearch]=useState(params.get('query')||''); const [level,setLevel]=useState('All'); const [branch,setBranch]=useState('All'); const {firebaseUser}=useAuth();
  const results=useMemo(()=>filterSubjects(subjects,search,level,branch),[level,branch,search]);
  const openSubject=async(name:string)=>{if(firebaseUser) await recordLearning(firebaseUser.uid,{type:'subject_progress',subject:name});};
  return <div className="mx-auto max-w-6xl space-y-7 p-5 sm:p-8"><header><p className="text-sm text-violet-300">Learning Hub</p><h2 className="mt-1 text-2xl font-bold">Explore engineering subjects</h2><p className="mt-2 text-sm text-slate-400">Search {subjects.length} subjects across seven engineering branches.</p></header>
    <div className="grid gap-3 md:grid-cols-[1fr_200px_240px]"><label className="relative"><Search className="absolute left-3 top-3 text-slate-500" size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search subjects or topics" className="w-full rounded-lg border border-slate-400/15 bg-[#111A2E] py-2.5 pl-10 pr-3 outline-none focus:border-violet-400"/></label><select value={level} onChange={e=>setLevel(e.target.value)} className="rounded-lg border border-slate-400/15 bg-[#111A2E] px-3 py-2.5"><option>All</option>{(['Foundational','Intermediate','Advanced'] as Level[]).map(x=><option key={x}>{x}</option>)}</select><select value={branch} onChange={e=>setBranch(e.target.value)} className="rounded-lg border border-slate-400/15 bg-[#111A2E] px-3 py-2.5"><option>All</option>{branches.map(x=><option key={x}>{x}</option>)}</select></div>
    {results.length?<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{results.map(s=><Link onClick={()=>void openSubject(s.name)} to={`/learning/tutor?subject=${encodeURIComponent(s.name)}`} key={s.id} className="rounded-xl border border-slate-400/15 bg-[#111A2E] p-5 transition hover:border-violet-400/30 hover:bg-[#16213A]"><div className="flex items-center gap-2 text-violet-200"><BookOpen size={18}/><span className="font-semibold text-white">{s.name}</span></div><p className="mt-3 text-sm leading-6 text-slate-400">{s.description}</p><p className="mt-4 text-xs text-slate-500">{s.level} · {s.branches.join(', ')}</p></Link>)}</div>:<div className="rounded-xl border border-dashed border-slate-400/20 p-8 text-center text-slate-400">No subjects match those filters.</div>}
    <section className="rounded-xl border border-slate-400/15 bg-[#111A2E] p-5"><h3 className="text-lg font-semibold">Mathematics curriculum · M1–M4</h3><div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{mathCurriculum.map(m=><div key={m.module} className="rounded-lg bg-[#16213A] p-4"><h4 className="font-semibold text-violet-200">{m.module}</h4><ul className="mt-2 space-y-2 text-sm text-slate-300">{m.topics.map(t=><li key={t}>{t}</li>)}</ul></div>)}</div></section>
  </div>;
}
