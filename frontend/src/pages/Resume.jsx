import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  HelpCircle, 
  Trash2, 
  Award,
  ArrowRight,
  TrendingUp,
  History,
  FolderOpen
} from 'lucide-react';

const Resume = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/resumes/history');
      setHistory(res.data);
    } catch (err) {
      console.error('Error fetching resume history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
        setError('');
      } else {
        setError('Only PDF resumes are supported');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf") {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Only PDF resumes are supported');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/resumes/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setAnalysis(res.data);
      fetchHistory(); // refresh history logs
    } catch (err) {
      console.error('Error uploading/analyzing resume:', err);
      const msg = err.response?.data?.message || 'Failed to process resume. Please ensure it contains readable text.';
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const loadPastAnalysis = (pastItem) => {
    setAnalysis(pastItem);
    setFile({ name: pastItem.resumeName });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAnalysis = () => {
    setAnalysis(null);
    setFile(null);
    setError('');
  };

  // SVG parameters for ATS Score Ring
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = analysis ? circumference - (analysis.atsScore / 100) * circumference : circumference;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header section */}
      <div className="flex items-center justify-between border-b border-slate-900/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            ATS <span className="gradient-text">Resume Analyzer</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Optimize your resume against ATS screeners and discover key technical skill gaps.</p>
        </div>
        {analysis && (
          <button 
            onClick={clearAnalysis}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-800 hover:text-slate-200 transition-colors"
          >
            Upload New
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Zone & Results Panel */}
      {!analysis && !uploading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main dropzone */}
          <div className="glass-panel p-8 rounded-2xl lg:col-span-2 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <UploadCloud size={18} className="text-brand-400" />
              Upload Document
            </h3>

            {/* Drag & Drop area */}
            <div 
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`
                border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300
                ${dragActive 
                  ? 'border-brand-500 bg-brand-500/10' 
                  : 'border-slate-800 bg-slate-900/20 hover:border-slate-700/80 hover:bg-slate-900/40'
                }
              `}
              onClick={() => document.getElementById('resume-file-input').click()}
            >
              <input
                id="resume-file-input"
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handleFileChange}
              />
              
              <div className="p-4 rounded-full bg-brand-500/10 text-brand-400 mb-4 animate-bounce">
                <UploadCloud size={30} />
              </div>
              <h4 className="font-semibold text-white text-sm">Drag and drop your resume file here</h4>
              <p className="text-slate-500 text-xs mt-1.5">Only PDF documents are accepted (Max size 10MB)</p>
            </div>

            {/* Selected File Box */}
            {file && (
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-3 overflow-hidden pr-2">
                  <FileText className="text-brand-400 shrink-0" size={20} />
                  <span className="text-xs font-semibold text-slate-300 truncate">{file.name}</span>
                </div>
                <button 
                  onClick={() => setFile(null)} 
                  className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!file}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-extrabold text-sm shadow-glow disabled:opacity-50 disabled:pointer-events-none transition-all"
            >
              Trigger ATS Analyzer
            </button>
          </div>

          {/* Quick Info Box */}
          <div className="glass-panel p-8 rounded-2xl flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="font-bold text-white text-base">ATS Compliance Core</h4>
              <ul className="space-y-3 text-xs text-slate-400">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Checks keyword alignments for engineering fields.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Highlights structural flaws that cause parsing bugs.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <span>Unveils missing critical tools and container technologies.</span>
                </li>
              </ul>
            </div>
            <div className="border-t border-slate-800/80 pt-4 mt-6 flex items-center gap-3">
              <Award className="text-brand-400" size={24} />
              <p className="text-[10px] text-slate-500">Optimizing resume compliance improves response rates by up to 3x.</p>
            </div>
          </div>
        </div>
      )}

      {/* UPLOADING STATE */}
      {uploading && (
        <div className="glass-panel p-12 rounded-2xl flex flex-col justify-center items-center text-center space-y-6">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-brand-500/10"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-brand-500 border-r-indigo-500 animate-spin"></div>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Extracting Resume Data</h3>
            <p className="text-slate-400 text-sm">PDFBox is parsing text blocks and scanning formatting tables...</p>
          </div>
        </div>
      )}

      {/* RESULTS DISPLAY */}
      {analysis && (
        <div className="space-y-6 animate-fade-in">
          {/* Scoring Header */}
          <div className="glass-panel p-8 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-6 items-center border border-indigo-500/20">
            <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-slate-900/50 border border-slate-800/80 relative text-center">
              {/* Circular Gauge */}
              <svg className="w-28 h-28 transform -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  className="stroke-slate-800"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  className="stroke-indigo-500 transition-all duration-1000 ease-out"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute top-[42px] flex flex-col items-center">
                <span className="text-2xl font-black text-white">{analysis.atsScore}</span>
                <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Score</span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <span className="text-[10px] font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                ATS Analysis
              </span>
              <h3 className="text-xl font-extrabold text-white mt-1">{analysis.resumeName}</h3>
              <p className="text-xs text-slate-400">
                Analyzed on {new Date(analysis.createdAt).toLocaleDateString()} at {new Date(analysis.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>

          {/* Results Lists Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Strengths Card */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm uppercase tracking-wider">
                <CheckCircle size={18} />
                <span>Strengths</span>
              </div>
              <div className="space-y-3">
                {analysis.strengths && analysis.strengths.map((str, i) => (
                  <div key={i} className="flex gap-2.5 text-xs text-slate-300 leading-relaxed items-start">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{str}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Missing Skills Card */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-amber-500 font-bold text-sm uppercase tracking-wider">
                <AlertCircle size={18} />
                <span>Missing Skills</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.missingSkills && analysis.missingSkills.map((skill, i) => (
                  <span 
                    key={i} 
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700 transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Improvements Card */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm uppercase tracking-wider">
                <TrendingUp size={18} />
                <span>Improvement Tips</span>
              </div>
              <div className="space-y-3">
                {analysis.improvementSuggestions && analysis.improvementSuggestions.map((imp, i) => (
                  <div key={i} className="flex gap-2.5 text-xs text-slate-300 leading-relaxed items-start">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <span>{imp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Log Section */}
      {!analysis && !uploading && (
        <div className="glass-panel p-8 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <History size={18} className="text-indigo-400" />
            Previous Resume Uploads
          </h3>

          {historyLoading ? (
            <p className="text-xs text-slate-500 animate-pulse">Loading archive...</p>
          ) : history.length === 0 ? (
            <p className="text-xs text-slate-500">No previous reviews logged. Upload your resume above to start!</p>
          ) : (
            <div className="space-y-3">
              {history.map((h) => (
                <div 
                  key={h.id} 
                  onClick={() => loadPastAnalysis(h)}
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-900/30 border border-slate-800/80 hover:border-slate-700/80 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-3 overflow-hidden pr-4">
                    <FolderOpen className="text-slate-500 group-hover:text-brand-400 shrink-0" size={18} />
                    <span className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">{h.resumeName}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-2.5 py-1 rounded text-[10px] font-black bg-slate-900 text-indigo-400 border border-slate-800">
                      ATS: {h.atsScore}%
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(h.createdAt).toLocaleDateString()}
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

export default Resume;
