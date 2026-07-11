import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Terminal, 
  FileText, 
  Route, 
  TrendingUp, 
  AlertTriangle,
  Award,
  Calendar,
  Layers,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip,
  CartesianGrid 
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await api.get('/dashboard/summary');
        setData(response.data);
      } catch (err) {
        console.error('Error fetching dashboard summary:', err);
        setError('Could not retrieve dashboard statistics. Ensure the backend is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center h-[80vh]">
        <div className="w-10 h-10 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-500 text-sm animate-pulse">Assembling analytics deck...</p>
      </div>
    );
  }

  // Pre-process chart data based on history
  const chartData = (data?.recentInterviews || [])
    .slice()
    .reverse()
    .map((item, idx) => ({
      name: `Int ${idx + 1}`,
      score: item.overallScore,
      role: item.jobRole
    }));

  // Fallback chart data if empty
  const defaultChartData = [
    { name: 'Start', score: 60 },
    { name: 'Mock 1', score: 68 },
    { name: 'Mock 2', score: 75 },
    { name: 'Mock 3', score: 82 },
  ];

  const displayChartData = chartData.length > 0 ? chartData : defaultChartData;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            Hello, <span className="gradient-text">{user?.username}</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Welcome to your adaptive career cockpit. Here is your progress summary.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 self-start md:self-auto">
          <Calendar size={14} className="text-brand-400" />
          <span>Active Session: {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Avg Interview Score */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700/80 transition-all duration-300">
          <div className="absolute top-0 right-0 p-3 bg-brand-500/10 rounded-bl-2xl text-brand-400">
            <Award size={20} />
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Avg Interview Score</p>
          <h3 className="text-3xl font-black text-white mt-3">{data?.averageInterviewScore || 0}%</h3>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-brand-400 font-medium">
            <span>{data?.totalInterviews || 0} interviews simulated</span>
          </div>
        </div>

        {/* Card 2: Latest ATS Score */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700/80 transition-all duration-300">
          <div className="absolute top-0 right-0 p-3 bg-indigo-500/10 rounded-bl-2xl text-indigo-400">
            <FileText size={20} />
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Latest ATS Rating</p>
          <h3 className="text-3xl font-black text-white mt-3">
            {data?.latestAtsScore ? `${data.latestAtsScore}%` : 'N/A'}
          </h3>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-indigo-400 font-medium">
            <span>{data?.totalResumes || 0} resume analyses</span>
          </div>
        </div>

        {/* Card 3: Active Roadmaps */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700/80 transition-all duration-300">
          <div className="absolute top-0 right-0 p-3 bg-violet-500/10 rounded-bl-2xl text-violet-400">
            <Route size={20} />
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Roadmaps</p>
          <h3 className="text-3xl font-black text-white mt-3">{data?.totalRoadmaps || 0}</h3>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-violet-400 font-medium">
            <span>Structured learning roadmaps</span>
          </div>
        </div>

        {/* Card 4: Quick Action Box */}
        <div className="bg-gradient-to-tr from-brand-600 to-indigo-600 p-6 rounded-2xl flex flex-col justify-between shadow-glow relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-300">
            <Terminal size={120} />
          </div>
          <h4 className="font-extrabold text-white text-base">Simulate Interview</h4>
          <p className="text-xs text-brand-100 mt-2 mb-4">Select a role, answer technical questions generated by AI, and get a skill gap report.</p>
          <Link 
            to="/interview" 
            className="w-fit flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-brand-700 font-bold text-xs hover:bg-slate-100 transition-colors"
          >
            Start Now
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      {/* Main Grid: Graph and Weak Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Trend Area Chart */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Score Analytics</h3>
              <p className="text-slate-500 text-xs mt-0.5">Mock interview historical progression</p>
            </div>
            <span className="flex items-center gap-1 text-[10px] font-bold text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded-lg border border-brand-500/20 uppercase tracking-wider">
              <TrendingUp size={12} />
              Performance Trend
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Focus / Weak Topics list */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 text-amber-500">
              <AlertTriangle size={18} />
              <h3 className="text-lg font-bold text-white">Targeted Skill Gaps</h3>
            </div>
            <p className="text-slate-500 text-xs mb-6">AI detected focus areas based on your resume shortcomings and poor interview answers.</p>

            <div className="space-y-2.5">
              {data?.weakTopics && data.weakTopics.map((topic, i) => (
                <div 
                  key={i} 
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-900/50 border border-slate-800/80 hover:border-slate-700/80 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shadow-glow shrink-0"></span>
                  <span className="text-xs font-semibold text-slate-300 truncate">{topic}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-900/60 pt-4 flex gap-4">
            <Link 
              to="/resume" 
              className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 text-center font-bold text-xs transition-all"
            >
              Analyze Resume
            </Link>
            <Link 
              to="/roadmap" 
              className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-center font-bold text-xs shadow-glow transition-all"
            >
              Build Roadmap
            </Link>
          </div>
        </div>
      </div>

      {/* History Log Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Interviews */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">Recent Mock Sessions</h3>
            <Link to="/interview" className="text-xs font-semibold text-brand-400 hover:underline flex items-center gap-1">
              Simulate Session
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="space-y-3.5">
            {(!data?.recentInterviews || data.recentInterviews.length === 0) ? (
              <div className="text-center py-10 text-slate-500 text-xs">
                No simulated sessions yet. Click above to run your first mock!
              </div>
            ) : (
              data.recentInterviews.map((session) => (
                <div 
                  key={session.id} 
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 transition-all group"
                >
                  <div className="overflow-hidden pr-4">
                    <p className="text-sm font-semibold text-white truncate">{session.jobRole}</p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Attempted on {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`
                      px-3 py-1.5 rounded-lg text-xs font-black shadow-inner
                      ${session.overallScore >= 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                        session.overallScore >= 60 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                        'bg-red-500/10 text-red-400 border border-red-500/20'}
                    `}>
                      {session.overallScore}/100
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Resume Analyses */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">Resume Reviews</h3>
            <Link to="/resume" className="text-xs font-semibold text-brand-400 hover:underline flex items-center gap-1">
              Upload Resume
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="space-y-3.5">
            {(!data?.recentResumes || data.recentResumes.length === 0) ? (
              <div className="text-center py-10 text-slate-500 text-xs">
                No resumes analyzed yet. Upload a PDF to evaluate your resume ATS compliance.
              </div>
            ) : (
              data.recentResumes.map((resume) => (
                <div 
                  key={resume.id} 
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 transition-all"
                >
                  <div className="overflow-hidden pr-4">
                    <p className="text-sm font-semibold text-white truncate">{resume.resumeName}</p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Uploaded on {new Date(resume.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg text-xs font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner">
                    ATS: {resume.atsScore}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
