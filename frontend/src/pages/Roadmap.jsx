import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  Route, 
  Map, 
  CheckSquare, 
  BookOpen, 
  Compass, 
  Calendar,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  History,
  Briefcase
} from 'lucide-react';

const Roadmap = () => {
  const [goal, setGoal] = useState('');
  const [generating, setGenerating] = useState(false);
  const [roadmap, setRoadmap] = useState(null);
  const [error, setError] = useState('');
  
  // Interactive checklist state map (key: milestoneIndex-taskIndex -> boolean)
  const [completedTasks, setCompletedTasks] = useState({});
  const [openMilestone, setOpenMilestone] = useState(0);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/roadmaps');
      setHistory(res.data);
    } catch (err) {
      console.error('Error fetching roadmaps:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!goal.trim()) return;
    
    setGenerating(true);
    setError('');
    setRoadmap(null);
    setCompletedTasks({});
    setOpenMilestone(0);

    try {
      const res = await api.post('/roadmaps/generate', { goal });
      setRoadmap(res.data);
      fetchHistory(); // refresh history logs
    } catch (err) {
      console.error('Error generating roadmap:', err);
      setError('Could not generate learning path. Using template.');
      // Emergency template
      setRoadmap({
        goal: goal,
        duration: "30 Days",
        milestones: [
          {
            title: "Stage 1: Core Revision",
            topics: ["Fundamentals", "Basic Syntax"],
            tasks: ["Revise definitions", "Review sample questions"],
            resources: ["GeeksforGeeks prep guide", "YouTube revision playlists"]
          }
        ]
      });
    } finally {
      setGenerating(false);
    }
  };

  const loadPastRoadmap = (pastItem) => {
    setRoadmap(pastItem);
    setGoal(pastItem.goal);
    setCompletedTasks({});
    setOpenMilestone(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTask = (milestoneIdx, taskIdx) => {
    const key = `${milestoneIdx}-${taskIdx}`;
    setCompletedTasks(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleClear = () => {
    setRoadmap(null);
    setGoal('');
    setError('');
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header section */}
      <div className="flex items-center justify-between border-b border-slate-900/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            AI <span className="gradient-text">Roadmap Generator</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Generate structured, step-by-step career transition roadmaps tailored to your goal.</p>
        </div>
        {roadmap && (
          <button 
            onClick={handleClear}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-800 hover:text-slate-200 transition-colors"
          >
            Create New
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Goal Prompt Input */}
      {!roadmap && !generating && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main prompt input */}
          <div className="glass-panel p-8 rounded-2xl lg:col-span-2 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Map size={18} className="text-brand-400" />
              Specify Your Target Goal
            </h3>

            <form onSubmit={handleGenerate} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                  Describe what you want to achieve
                </label>
                <textarea
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-sm font-medium leading-relaxed"
                  placeholder="e.g. 'Crack TCS NQT in 30 days', 'Transition from Java Dev to Spring Boot Architect', 'Learn React.js and CSS modules in 2 weeks'"
                  required
                />
              </div>

              {/* Sample Quick Prompts */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Inspirations</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Crack TCS NQT in 30 days",
                    "Become a Spring Boot Backend Engineer",
                    "Transition from QA to Full Stack Java Dev"
                  ].map((phrase, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setGoal(phrase)}
                      className="px-3 py-1.5 rounded-lg text-xs bg-slate-900 border border-slate-800 text-slate-400 hover:border-brand-500 hover:text-white transition-colors"
                    >
                      {phrase}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-extrabold text-sm shadow-glow transition-all"
              >
                Synthesize Learning Path
              </button>
            </form>
          </div>

          {/* Quick instructions card */}
          <div className="glass-panel p-8 rounded-2xl flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="font-bold text-white text-base">Timeline Guidelines</h4>
              <ul className="space-y-3 text-xs text-slate-400">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Gemini sections materials into weekly milestones.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Tasks represent daily actionable learning checkpoints.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Resources link directly to top articles and platforms.</span>
                </li>
              </ul>
            </div>
            <div className="border-t border-slate-800/80 pt-4 mt-6 flex items-center gap-3">
              <Compass className="text-brand-400" size={24} />
              <p className="text-[10px] text-slate-500">Continuous monitoring lets you track roadmap checkboxes interactively.</p>
            </div>
          </div>
        </div>
      )}

      {/* GENERATING LOADING SCREEN */}
      {generating && (
        <div className="glass-panel p-12 rounded-2xl flex flex-col justify-center items-center text-center space-y-6">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-brand-500/10"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-brand-500 border-r-indigo-500 animate-spin"></div>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Synthesizing Learning Milestones</h3>
            <p className="text-slate-400 text-sm">Structuring weeks, detailing code tasks, and filtering online resources...</p>
          </div>
        </div>
      )}

      {/* ROADMAP TIMELINE PRESENTATION */}
      {roadmap && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Timeline details (left column, 2 cols width) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header info */}
            <div className="glass-panel p-6 rounded-2xl flex justify-between items-center border border-indigo-500/10">
              <div className="overflow-hidden pr-2">
                <span className="text-[10px] font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                  Target Roadmap
                </span>
                <h3 className="text-xl font-extrabold text-white mt-3 truncate">{roadmap.goal}</h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-black bg-slate-900 border border-slate-800 text-brand-400 px-4 py-2.5 rounded-xl shrink-0">
                <Calendar size={14} />
                <span>{roadmap.duration}</span>
              </div>
            </div>

            {/* Timline milestone elements */}
            <div className="relative pl-6 timeline-line space-y-6">
              {roadmap.milestones && roadmap.milestones.map((ms, msIdx) => {
                const isOpen = openMilestone === msIdx;
                
                // Calculate percentage of tasks completed in this milestone
                const milestoneTasks = ms.tasks || [];
                const completedCount = milestoneTasks.filter((_, taskIdx) => completedTasks[`${msIdx}-${taskIdx}`]).length;
                const progressPct = milestoneTasks.length > 0 ? Math.round((completedCount / milestoneTasks.length) * 100) : 0;

                return (
                  <div key={msIdx} className="relative z-10 space-y-3">
                    {/* Node indicator on vertical line */}
                    <div className={`
                      absolute -left-[35px] top-1.5 w-[18px] h-[18px] rounded-full border-4 flex items-center justify-center transition-all duration-300
                      ${progressPct === 100 ? 'bg-emerald-500 border-emerald-950' : 'bg-brand-500 border-brand-950 shadow-glow'}
                    `} />

                    {/* Milestone accordion header */}
                    <div 
                      onClick={() => setOpenMilestone(isOpen ? null : msIdx)}
                      className={`
                        glass-panel p-5 rounded-2xl border hover:border-slate-700/80 cursor-pointer flex items-center justify-between transition-all
                        ${isOpen ? 'border-slate-700 bg-slate-900/40' : 'border-slate-800/80 bg-slate-900/10'}
                      `}
                    >
                      <div className="overflow-hidden pr-2">
                        <h4 className="text-sm font-bold text-slate-200">{ms.title}</h4>
                        {/* progress tracker */}
                        <div className="flex items-center gap-2 mt-2">
                          <div className="w-20 h-1 bg-slate-950 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-500" style={{ width: `${progressPct}%` }} />
                          </div>
                          <span className="text-[10px] font-bold text-slate-500">{progressPct}% Tasks Done</span>
                        </div>
                      </div>
                      
                      {isOpen ? <ChevronUp size={16} className="text-slate-400 shrink-0" /> : <ChevronDown size={16} className="text-slate-400 shrink-0" />}
                    </div>

                    {/* Expanded details */}
                    {isOpen && (
                      <div className="glass-panel p-6 rounded-2xl border border-slate-800 bg-slate-900/20 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                        {/* Left column: Topics & Checklist */}
                        <div className="space-y-4">
                          {/* Topics List */}
                          <div className="space-y-2">
                            <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500">Core Topics</span>
                            <div className="flex flex-wrap gap-1.5">
                              {ms.topics && ms.topics.map((t, idx) => (
                                <span key={idx} className="px-2 py-1 rounded-md text-[10px] font-semibold bg-slate-900/60 border border-slate-850 text-slate-300">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Actionable tasks checklist */}
                          <div className="space-y-2.5">
                            <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500 flex items-center gap-1.5">
                              <CheckSquare size={10} />
                              Action Checkpoints
                            </span>
                            <div className="space-y-2">
                              {ms.tasks && ms.tasks.map((task, taskIdx) => {
                                const isChecked = !!completedTasks[`${msIdx}-${taskIdx}`];
                                return (
                                  <div 
                                    key={taskIdx}
                                    onClick={() => toggleTask(msIdx, taskIdx)}
                                    className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-900 hover:border-slate-850 cursor-pointer select-none transition-all"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      readOnly
                                      className="rounded bg-slate-900 border-slate-800 text-brand-600 focus:ring-brand-500 focus:ring-offset-slate-950 mt-0.5 shrink-0 accent-brand-500 cursor-pointer"
                                    />
                                    <span className={`text-xs leading-normal transition-all ${isChecked ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                                      {task}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Right column: References */}
                        <div className="space-y-4">
                          <div className="space-y-2.5">
                            <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500 flex items-center gap-1.5">
                              <BookOpen size={10} />
                              Curated Learning Materials
                            </span>
                            <div className="space-y-2">
                              {ms.resources && ms.resources.map((res, resIdx) => (
                                <div key={resIdx} className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-850 text-xs text-slate-300 leading-relaxed flex gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                                  <span>{res}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick advice sidebar (right column) */}
          <div className="glass-panel p-6 rounded-2xl h-fit space-y-6">
            <h4 className="font-bold text-white text-base">Mentorship Guidelines</h4>
            <div className="space-y-4 text-xs text-slate-400">
              <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 space-y-1.5">
                <span className="font-bold text-indigo-400 uppercase tracking-widest text-[9px]">Roadmap Focus</span>
                <p className="leading-relaxed">This roadmap is dynamically optimized for your objective. Work on the checklist tasks systematically daily to build core proficiency.</p>
              </div>
              <div className="p-4 rounded-xl bg-brand-500/5 border border-brand-500/10 space-y-1.5">
                <span className="font-bold text-brand-400 uppercase tracking-widest text-[9px]">Checklist Advantage</span>
                <p className="leading-relaxed">Toggling task checkboxes updates your progress metrics. Completing all checkpoints in a stage primes you for target mock interviews.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Log Section */}
      {!roadmap && !generating && (
        <div className="glass-panel p-8 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <History size={18} className="text-indigo-400" />
            Previous Learning Journeys
          </h3>

          {historyLoading ? (
            <p className="text-xs text-slate-500 animate-pulse">Loading journey archive...</p>
          ) : history.length === 0 ? (
            <p className="text-xs text-slate-500">No roadmaps stored yet. Enter a target goal above to generate your first path!</p>
          ) : (
            <div className="space-y-3">
              {history.map((r) => (
                <div 
                  key={r.id} 
                  onClick={() => loadPastRoadmap(r)}
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-900/30 border border-slate-800/80 hover:border-slate-700/80 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-3 overflow-hidden pr-4">
                    <Briefcase className="text-slate-500 group-hover:text-brand-400 shrink-0" size={18} />
                    <span className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">{r.goal}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-2.5 py-1 rounded text-[10px] font-black bg-slate-900 text-indigo-400 border border-slate-800">
                      {r.duration}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Roadmap;
