import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  Terminal, 
  ChevronRight, 
  HelpCircle, 
  Send, 
  Award, 
  Clock, 
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Sparkles,
  BookOpen,
  MessageSquare
} from 'lucide-react';

const Interview = () => {
  const [step, setStep] = useState(0); // 0: Config/Role, 1: Answering, 2: Evaluating, 3: Review Results
  const [jobRole, setJobRole] = useState('Java Developer');
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  
  const [evaluation, setEvaluation] = useState(null);
  const [loadingMsg, setLoadingMsg] = useState('Generating interview questions...');
  const [openAccordion, setOpenAccordion] = useState(null);
  
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Load history on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/interviews/history');
      setHistory(res.data);
    } catch (err) {
      console.error('Error fetching interview history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleStart = async () => {
    setStep(2);
    setLoadingMsg('Assembling tailored question list via Gemini...');
    try {
      const res = await api.post('/interviews/generate', { jobRole });
      setQuestions(res.data);
      setAnswers(new Array(res.data.length).fill(''));
      setCurrentIdx(0);
      setCurrentAnswer('');
      setStep(1);
    } catch (err) {
      console.error('Error starting interview:', err);
      alert('Could not start mock session. Using fallback questions.');
      setQuestions([
        "Explain the core features of " + jobRole + ".",
        "What are the best practices for coding in " + jobRole + "?",
        "Describe a complex technical problem you solved using " + jobRole + "."
      ]);
      setAnswers(new Array(3).fill(''));
      setCurrentIdx(0);
      setCurrentAnswer('');
      setStep(1);
    }
  };

  const handleNext = () => {
    const updated = [...answers];
    updated[currentIdx] = currentAnswer;
    setAnswers(updated);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setCurrentAnswer(answers[currentIdx + 1] || '');
    } else {
      handleSubmit(updated);
    }
  };

  const handlePrevious = () => {
    const updated = [...answers];
    updated[currentIdx] = currentAnswer;
    setAnswers(updated);

    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
      setCurrentAnswer(answers[currentIdx - 1]);
    }
  };

  const handleDontKnow = () => {
    const updated = [...answers];
    updated[currentIdx] = "Don't Know";
    setAnswers(updated);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setCurrentAnswer(answers[currentIdx + 1] || '');
    } else {
      handleSubmit(updated);
    }
  };

  const handleSubmit = async (finalAnswers) => {
    setStep(2);
    setLoadingMsg('Submitting responses... Analysing technical depth...');
    
    const formattedAnswers = questions.map((q, idx) => ({
      question: q,
      userAnswer: finalAnswers[idx]
    }));

    try {
      const res = await api.post('/interviews/evaluate', {
        jobRole,
        answers: formattedAnswers
      });
      setEvaluation(res.data);
      setStep(3);
      fetchHistory(); // refresh history logs
    } catch (err) {
      console.error('Error submitting evaluation:', err);
      alert('Failed to evaluate answers. Try again.');
      setStep(1);
    }
  };

  const loadPastSession = async (id) => {
    setStep(2);
    setLoadingMsg('Retrieving archived session logs...');
    try {
      const res = await api.get(`/interviews/${id}`);
      setEvaluation(res.data);
      setJobRole(res.data.jobRole);
      setStep(3);
    } catch (err) {
      console.error('Error loading session:', err);
      alert('Failed to load past session');
      setStep(0);
    }
  };

  const toggleAccordion = (idx) => {
    setOpenAccordion(openAccordion === idx ? null : idx);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header section */}
      <div className="flex items-center justify-between border-b border-slate-900/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            AI <span className="gradient-text">Mock Interviewer</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Challenge yourself with adaptive technical mock sessions powered by Gemini.</p>
        </div>
        {step > 0 && (
          <button 
            onClick={() => setStep(0)} 
            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-800 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Config
          </button>
        )}
      </div>

      {/* STEP 0: Configuration Page */}
      {step === 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Config card */}
          <div className="glass-panel p-8 rounded-2xl lg:col-span-2 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Terminal size={18} className="text-brand-400" />
              Configure Interview Session
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                  Select Target Job Role
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {['Java Developer', 'Spring Boot Developer', 'Full Stack Developer'].map((role) => (
                    <button
                      key={role}
                      onClick={() => setJobRole(role)}
                      className={`
                        p-4 rounded-xl border text-left font-semibold text-sm transition-all duration-200
                        ${jobRole === role 
                          ? 'border-brand-500 bg-brand-500/10 text-white shadow-glow' 
                          : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700/80 hover:text-slate-200'
                        }
                      `}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Or enter custom role
                </label>
                <input
                  type="text"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-sm font-medium"
                  placeholder="e.g. Backend Engineer, React Architect"
                />
              </div>
            </div>

            <button
              onClick={handleStart}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-extrabold text-sm shadow-glow hover:shadow-glow-lg transition-all"
            >
              Initialize Simulation
            </button>
          </div>

          {/* Quick tips card */}
          <div className="glass-panel p-8 rounded-2xl flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="font-bold text-white text-base">Simulation Tips</h4>
              <ul className="space-y-3 text-xs text-slate-400">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Gemini generates exactly 5 questions testing technical boundaries.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Be descriptive. Detailed explanations receive higher semantic scores.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Include pseudocode or architectural concepts in descriptions.</span>
                </li>
              </ul>
            </div>
            <div className="border-t border-slate-800/80 pt-4 mt-6 flex items-center gap-3">
              <HelpCircle className="text-brand-400" size={24} />
              <p className="text-[10px] text-slate-500">Need specific help? Reach out to support or review system logs.</p>
            </div>
          </div>

          {/* History log panel */}
          <div className="glass-panel p-8 rounded-2xl lg:col-span-3">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Clock size={18} className="text-indigo-400" />
              Past Simulator Sessions
            </h3>

            {historyLoading ? (
              <p className="text-xs text-slate-500 animate-pulse">Loading logs...</p>
            ) : history.length === 0 ? (
              <p className="text-xs text-slate-500">No mock sessions found. Complete your first mock session above!</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {history.map((h) => (
                  <div 
                    key={h.id} 
                    onClick={() => loadPastSession(h.id)}
                    className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-slate-700/80 cursor-pointer transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-sm font-semibold text-white group-hover:text-brand-400 transition-colors truncate">{h.jobRole}</h4>
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-slate-800 text-brand-400 border border-slate-700">
                          {h.overallScore}/100
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-2 line-clamp-2">{h.overallFeedback}</p>
                    </div>
                    <span className="text-[10px] text-slate-600 mt-4 self-end">
                      {new Date(h.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 1: Answering Page */}
      {step === 1 && (
        <div className="glass-panel p-8 rounded-2xl space-y-6">
          {/* Progress header */}
          <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
            <span>Progress: Question {currentIdx + 1} of {questions.length}</span>
            <span className="text-brand-400">{Math.round(((currentIdx + 1) / questions.length) * 100)}% Complete</span>
          </div>
          
          {/* Progress bar */}
          <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question panel */}
          <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800/80 flex items-start gap-4">
            <div className="p-2.5 rounded-lg bg-brand-500/10 text-brand-400 shrink-0">
              <HelpCircle size={22} />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Technical Question</span>
              <h4 className="text-lg font-bold text-white mt-1 leading-relaxed">{questions[currentIdx]}</h4>
            </div>
          </div>

          {/* Answer Area */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              Your Detailed Explanation
            </label>
            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              rows={8}
              className="w-full px-4 py-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-sm font-medium leading-relaxed"
              placeholder="Explain core concepts, architectural blocks, or write code snippets. Clear syntax yields better feedback."
            />
          </div>

          {/* Nav buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-900/60">
            <button
              onClick={handlePrevious}
              disabled={currentIdx === 0}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 disabled:opacity-30 disabled:pointer-events-none text-xs font-bold transition-all"
            >
              Previous Question
            </button>
            <button
              onClick={handleDontKnow}
              className="px-4 py-2.5 rounded-xl bg-slate-900/60 hover:bg-amber-500/10 text-amber-500 hover:text-amber-400 border border-slate-850 hover:border-amber-500/20 text-xs font-bold transition-all"
            >
              Don't Know / Skip
            </button>
            <button
              onClick={handleNext}
              disabled={!currentAnswer.trim()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-xs shadow-glow transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center gap-1.5"
            >
              {currentIdx === questions.length - 1 ? 'Finish & Evaluate' : 'Next Question'}
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Loading / Evaluation Screen */}
      {step === 2 && (
        <div className="glass-panel p-12 rounded-2xl flex flex-col justify-center items-center text-center space-y-6">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-brand-500/10"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-brand-500 border-r-indigo-500 animate-spin"></div>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Processing Simulation</h3>
            <p className="text-slate-400 text-sm">{loadingMsg}</p>
          </div>
          <div className="max-w-md p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-500 leading-relaxed italic animate-pulse">
            "Gemini processes your syntax structure, searches for core conceptual keywords, and generates constructive improvements."
          </div>
        </div>
      )}

      {/* STEP 3: Evaluation Results Dashboard */}
      {step === 3 && evaluation && (
        <div className="space-y-6 animate-fade-in">
          {/* Dashboard Overall Score */}
          <div className="glass-panel p-8 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-6 items-center border border-brand-500/25">
            <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 text-center">
              <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider">Overall Score</span>
              <div className="relative mt-4 flex items-center justify-center">
                <h3 className="text-5xl font-black text-white z-10">{evaluation.overallScore}</h3>
                <span className="text-slate-500 text-xs font-semibold absolute -right-6 bottom-1">/100</span>
              </div>
              <span className="mt-4 px-3 py-1 rounded-full text-[10px] font-black bg-brand-500/10 text-brand-400 uppercase tracking-widest border border-brand-500/25">
                Processed
              </span>
            </div>

            <div className="md:col-span-3 space-y-3">
              <span className="text-[10px] font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                {jobRole} Evaluation
              </span>
              <h3 className="text-xl font-extrabold text-white mt-1">AI Diagnostic Summary</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{evaluation.overallFeedback}</p>
            </div>
          </div>

          {/* Breakdown Header */}
          <div className="flex items-center gap-2 mt-8">
            <MessageSquare className="text-brand-400" size={18} />
            <h3 className="text-lg font-bold text-white">Granular Answer Review</h3>
          </div>

          {/* Detailed Question Accordion */}
          <div className="space-y-4">
            {evaluation.evaluations && evaluation.evaluations.map((evalItem, idx) => {
              const isOpen = openAccordion === idx;
              return (
                <div 
                  key={idx} 
                  className={`
                    rounded-2xl border transition-all duration-300 overflow-hidden
                    ${isOpen ? 'border-slate-700 bg-slate-900/30' : 'border-slate-800/80 bg-slate-900/10 hover:border-slate-700/80'}
                  `}
                >
                  {/* Trigger bar */}
                  <button
                    onClick={() => toggleAccordion(idx)}
                    className="w-full p-5 flex items-center justify-between text-left focus:outline-none"
                  >
                    <div className="flex items-center gap-4 overflow-hidden pr-2">
                      <span className="text-xs font-bold text-slate-500 shrink-0">Q{idx + 1}</span>
                      <h4 className="text-sm font-semibold text-slate-200 truncate">{evalItem.question}</h4>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className={`
                        px-2.5 py-1 rounded-md text-[10px] font-bold shadow-inner
                        ${evalItem.score >= 8 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                          evalItem.score >= 5 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                          'bg-red-500/10 text-red-400 border border-red-500/20'}
                      `}>
                        {evalItem.score}/10
                      </span>
                      {isOpen ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                    </div>
                  </button>

                  {/* Expanded block */}
                  {isOpen && (
                    <div className="px-5 pb-5 border-t border-slate-900/60 pt-4 space-y-4 text-xs">
                      {/* Your Answer */}
                      <div className="space-y-1.5">
                        <span className="font-bold text-slate-500 uppercase tracking-widest text-[9px]">Your Submitted Answer</span>
                        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-900/80 text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {evalItem.userAnswer || <span className="italic text-slate-600">No answer submitted.</span>}
                        </div>
                      </div>

                      {/* Correct Concept */}
                      <div className="space-y-1.5">
                        <span className="font-bold text-brand-400 uppercase tracking-widest text-[9px] flex items-center gap-1">
                          <BookOpen size={10} />
                          Expectation / Key Concepts
                        </span>
                        <div className="p-3.5 rounded-xl bg-brand-500/5 border border-brand-500/10 text-slate-300 leading-relaxed">
                          {evalItem.correctAnswer}
                        </div>
                      </div>

                      {/* AI Critiques */}
                      <div className="space-y-1.5">
                        <span className="font-bold text-indigo-400 uppercase tracking-widest text-[9px] flex items-center gap-1">
                          <Award size={10} />
                          Actionable Feedback
                        </span>
                        <div className="p-3.5 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-slate-300 leading-relaxed">
                          {evalItem.feedback}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick Restart Panel */}
          <div className="pt-6 border-t border-slate-900/60 flex justify-end gap-3">
            <button
              onClick={() => setStep(0)}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs font-bold transition-all"
            >
              Restart Simulation
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Interview;
