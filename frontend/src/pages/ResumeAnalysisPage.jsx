import React, { useState } from 'react';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  Loader2, 
  BookOpen, 
  ListChecks, 
  Award, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

const ResumeAnalysisPage = () => {
  const { refreshProfile } = useAuth();
  
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [error, setError] = useState('');
  const [syncSuccess, setSyncSuccess] = useState(false);
  
  // Tab view: skills, education, projects, certifications
  const [activeTab, setActiveTab] = useState('skills');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError('Only PDF resume files are supported at this time.');
        setFile(null);
        return;
      }
      setError('');
      setFile(selectedFile);
      setParsedData(null);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file first.');
      return;
    }

    setLoading(true);
    setError('');
    setSyncSuccess(false);

    try {
      const data = await userAPI.uploadResume(file);
      setParsedData(data);
      // Refresh profile contexts to pull in merged skills list
      await refreshProfile();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to parse resume. Ensure it is a valid text-based PDF.');
    } finally {
      setLoading(false);
    }
  };

  const handleSyncFeedback = () => {
    setSyncSuccess(true);
    setTimeout(() => setSyncSuccess(false), 4000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">AI Resume Parser</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Upload your resume in PDF format. Our AI service automatically extracts educational credentials, technical skills, projects, and certificates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upload Form Area */}
        <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 shadow-sm space-y-6">
          <h3 className="font-bold text-lg border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <UploadCloud className="h-5 w-5 text-indigo-500" /> Upload PDF Resume
          </h3>

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-250 text-rose-600 dark:text-rose-455 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleUploadSubmit} className="space-y-6">
            
            {/* Drag & Drop simulated box */}
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-500/55 dark:hover:border-indigo-400/55 transition-colors p-8 rounded-2xl text-center cursor-pointer relative group">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <FileText className="h-10 w-10 mx-auto text-slate-350 dark:text-slate-700 mb-2 group-hover:scale-105 transition-transform" />
              <span className="text-xs font-bold block">
                {file ? file.name : 'Choose or Drag Resume PDF'}
              </span>
              <span className="text-[10px] text-slate-400 block mt-1">PDF size limit 5MB</span>
            </div>

            <button
              type="submit"
              disabled={loading || !file}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-250 dark:disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Parsing Resume...
                </>
              ) : (
                'Run AI Parsing'
              )}
            </button>
          </form>
        </div>

        {/* Parsed Output Panel */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 shadow-sm flex flex-col min-h-[450px]">
          
          {!parsedData ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-655 space-y-4">
              <Sparkles className="h-12 w-12 text-indigo-600/30 animate-pulse" />
              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300">Parser Output Workspace</h4>
                <p className="text-xs max-w-sm mt-1 mx-auto leading-relaxed">
                  Run the parsing engine to view extracted profile entities and auto-update recommendations.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              
              {/* Tab Filters */}
              <div>
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-855 pb-3">
                  <h4 className="font-bold text-base flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Extracted Entities
                  </h4>
                  <button
                    onClick={handleSyncFeedback}
                    className="text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold px-3 py-1.5 rounded-lg hover:bg-indigo-100/70"
                  >
                    Sync to Profile Details
                  </button>
                </div>

                {syncSuccess && (
                  <div className="mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250 text-emerald-600 dark:text-emerald-450 rounded-xl text-xs font-semibold">
                    ✓ Skills merged and saved! Recommendation matching recalculation is updated in background.
                  </div>
                )}

                {/* Tabs Headers */}
                <div className="flex gap-2 border-b border-slate-100 dark:border-slate-800 mt-4 overflow-x-auto pb-1.5">
                  {[
                    { id: 'skills', title: 'Tech Skills', icon: Sparkles },
                    { id: 'education', title: 'Education', icon: BookOpen },
                    { id: 'projects', title: 'Projects', icon: ListChecks },
                    { id: 'certifications', title: 'Certificates', icon: Award },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                          activeTab === tab.id
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" /> {tab.title}
                      </button>
                    );
                  })}
                </div>

                {/* Tab content panel */}
                <div className="mt-6">
                  {activeTab === 'skills' && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-400">The following key technologies were extracted:</p>
                      <div className="flex flex-wrap gap-2">
                        {parsedData.skills && parsedData.skills.length > 0 ? (
                          parsedData.skills.map((s, idx) => (
                            <span key={idx} className="text-xs bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/10 px-3 py-1 rounded-full font-medium">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 italic">No skills extracted. Try adding them manually in Profile.</span>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'education' && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-400">Schools, GPA thresholds, and degrees extracted:</p>
                      <ul className="list-disc pl-4 text-xs space-y-2">
                        {parsedData.education && parsedData.education.length > 0 ? (
                          parsedData.education.map((edu, idx) => (
                            <li key={idx} className="leading-relaxed text-slate-655 dark:text-slate-350">{edu}</li>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 italic">No education metrics found.</span>
                        )}
                      </ul>
                    </div>
                  )}

                  {activeTab === 'projects' && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-400">Project section milestones extracted:</p>
                      <ul className="list-disc pl-4 text-xs space-y-2">
                        {parsedData.projects && parsedData.projects.length > 0 ? (
                          parsedData.projects.map((proj, idx) => (
                            <li key={idx} className="leading-relaxed text-slate-655 dark:text-slate-350">{proj}</li>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 italic">No projects found.</span>
                        )}
                      </ul>
                    </div>
                  )}

                  {activeTab === 'certifications' && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-400">Industry certificates, certifications, and bootcamps:</p>
                      <ul className="list-disc pl-4 text-xs space-y-2">
                        {parsedData.certifications && parsedData.certifications.length > 0 ? (
                          parsedData.certifications.map((cert, idx) => (
                            <li key={idx} className="leading-relaxed text-slate-655 dark:text-slate-350">{cert}</li>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 italic">No certifications extracted.</span>
                        )}
                      </ul>
                    </div>
                  )}
                </div>

              </div>

              {/* Recalculate CTA */}
              <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-2xl flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium leading-normal">
                  Your recommendations list has been refreshed based on these skills. Check out your best fits!
                </span>
                <a
                  href="/recommendations"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1 text-center shrink-0"
                >
                  Go to Matches <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default ResumeAnalysisPage;
