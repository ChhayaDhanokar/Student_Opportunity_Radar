import React, { useState, useEffect } from 'react';
import { recommendationAPI, opportunityAPI } from '../services/api';
import { ensureAbsoluteUrl, isValidUrl } from '../utils/url';
import { 
  Sparkles, 
  RefreshCw, 
  Calendar, 
  Building2, 
  ChevronRight, 
  Loader2, 
  BookOpen, 
  CheckCircle2,
  X
} from 'lucide-react';

const RecommendationPage = () => {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  // Detail Modal/Drawer states
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [gapAnalysis, setGapAnalysis] = useState(null);
  const [gapLoading, setGapLoading] = useState(false);

  const fetchRecommendations = async (triggerRecalc = false) => {
    if (triggerRecalc) {
      setRecalculating(true);
    } else {
      setLoading(true);
    }
    try {
      let data;
      if (triggerRecalc) {
        data = await recommendationAPI.recalculate();
      } else {
        data = await recommendationAPI.getRecommendations();
      }
      setRecs(data);
    } catch (err) {
      console.error('Failed to load recommendations:', err);
    } finally {
      setLoading(false);
      setRecalculating(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleRecalculate = () => {
    fetchRecommendations(true);
  };

  const handleViewGapDetails = async (opp) => {
    setSelectedOpp(opp);
    setGapAnalysis(null);
    setGapLoading(true);
    try {
      const gap = await recommendationAPI.getGapAnalysis(opp.id);
      setGapAnalysis(gap);
    } catch (err) {
      console.error('Failed to load gap analysis:', err);
    } finally {
      setGapLoading(false);
    }
  };

  const handleApplyClick = async (opp) => {
    try {
      await opportunityAPI.apply(opp.id, 'Applied');
      const link = ensureAbsoluteUrl(opp.link);
      if (isValidUrl(link)) {
        window.open(link, '_blank');
      } else {
        console.warn('Invalid opportunity link:', opp.link);
        window.open(opp.link, '_blank');
      }
    } catch (err) {
      console.error('Apply tracking sync failed:', err);
      const link = ensureAbsoluteUrl(opp.link);
      if (isValidUrl(link)) {
        window.open(link, '_blank');
      } else {
        window.open(opp.link, '_blank');
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header with Recalculate CTA */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-blue-600" /> Smart Recommendations
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Curated opportunities matched against your branch, skills, and interests.
          </p>
        </div>
        <button
          onClick={handleRecalculate}
          disabled={recalculating || loading}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-850 text-white disabled:text-slate-400 font-bold rounded-xl text-sm transition-all shadow-sm"
        >
          {recalculating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Syncing...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" /> Sync Match Scores
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex h-[40vh] items-center justify-center text-blue-600">
          <Loader2 className="h-10 w-10 animate-spin" />
        </div>
      ) : recs.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          <Sparkles className="h-12 w-12 mx-auto text-slate-350 dark:text-slate-700 mb-3 animate-pulse" />
          <h3 className="font-bold text-lg">No matches found yet</h3>
          <p className="text-sm text-slate-450 dark:text-slate-500 max-w-md mx-auto mt-1 leading-normal">
            Fill in your skills/branch details on your Profile Page and click 'Sync Match Scores' to build recommendations!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {recs.map((rec) => {
            const opp = rec.opportunity;
            return (
              <div
                key={rec.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-6 rounded-3xl shadow-sm hover:shadow-md hover:border-slate-350 dark:hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Details */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-105 dark:bg-slate-850 px-2 py-1 rounded">
                      {opp.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-500/10 text-blue-650 dark:text-blue-400 rounded">
                      Score: {rec.matchScore}% Match
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base text-slate-850 dark:text-slate-100">{opp.title}</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">
                      <Building2 className="h-3.5 w-3.5" /> {opp.company}
                    </p>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    Reason: "{rec.reason}"
                  </p>

                  {/* Missing Skills Badge */}
                  {rec.missingSkills && rec.missingSkills.trim().length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] font-bold text-rose-500">Missing Skills:</span>
                      {rec.missingSkills.split(',').map((skill, idx) => (
                        <span key={idx} className="text-[9px] font-medium bg-rose-50 dark:bg-rose-950/20 text-rose-650 dark:text-rose-400 px-2 py-0.5 rounded border border-rose-100/50">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Score Dial & Action Button */}
                <div className="flex items-center gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100 dark:border-slate-800 justify-between md:justify-end">
                  <div className="flex flex-col text-left md:text-right">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold md:justify-end">
                      <Calendar className="h-3.5 w-3.5" /> Closes: {new Date(opp.deadline).toLocaleDateString()}
                    </span>
                  </div>

                  <button
                    onClick={() => handleViewGapDetails(opp)}
                    className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-650 dark:text-blue-400 rounded-xl hover:bg-blue-100 transition-colors flex items-center gap-1 font-bold text-xs"
                  >
                    View Path <ChevronRight className="h-4.5 w-4.5" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Path Modal */}
      {selectedOpp && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/55 backdrop-blur-sm">
          <div className="w-full max-w-xl h-screen bg-white dark:bg-slate-900 p-6 md:p-8 flex flex-col justify-between shadow-2xl relative overflow-y-auto animate-slide-in">
            <button
              onClick={() => setSelectedOpp(null)}
              className="absolute top-6 right-6 p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-450 bg-blue-500/10 px-3 py-1 rounded-full">
                  {selectedOpp.category}
                </span>
                <h3 className="font-extrabold text-xl mt-3">{selectedOpp.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{selectedOpp.company}</p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-sm uppercase text-slate-400 tracking-wider">Opportunity Overview</h4>
                <p className="text-xs leading-relaxed text-slate-550 dark:text-slate-400">
                  {selectedOpp.description}
                </p>
              </div>

              <div className="p-5 bg-slate-55 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
                <h4 className="font-bold text-sm flex items-center gap-1.5 text-blue-600 dark:text-blue-450">
                  <Sparkles className="h-5 w-5" /> Compatibility Breakdown
                </h4>

                {gapLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  </div>
                ) : gapAnalysis ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>Calculated Match Score:</span>
                      <span className="text-blue-600">{gapAnalysis.match_score}% Match</span>
                    </div>

                    {gapAnalysis.missing_skills && gapAnalysis.missing_skills.length > 0 ? (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-rose-500 block">Missing Skills ({gapAnalysis.missing_skills.length}):</span>
                        <div className="flex flex-wrap gap-1.5">
                          {gapAnalysis.missing_skills.map((s) => (
                            <span key={s} className="text-[10px] bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 px-2.5 py-1 rounded-lg border border-rose-100/50">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-emerald-500 block">✓ Profile fully matches opportunity requirements!</span>
                    )}

                    {gapAnalysis.learning_path && gapAnalysis.learning_path.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-800/50 space-y-2">
                        <span className="text-xs font-bold text-blue-600 flex items-center gap-1.5">
                          <BookOpen className="h-4.5 w-4.5" /> Recommended Learning Path:
                        </span>
                        <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                          {gapAnalysis.learning_path.map((path, i) => (
                            <div key={i} className="p-3.5 bg-white dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl space-y-1.5">
                              <h5 className="font-bold text-xs">{path.title} • (Est: {path.duration})</h5>
                              <p className="text-[10px] text-slate-500 leading-normal">{path.project}</p>
                              {path.resources && path.resources.map((res, ri) => (
                                <a
                                  key={ri}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-blue-600 hover:underline block font-semibold"
                                >
                                  → Study: {res.name}
                                </a>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Match score data unavailable.</p>
                )}
              </div>
            </div>

            <div className="flex gap-4 mt-6 pt-6 border-t border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900">
              <button
                onClick={() => handleApplyClick(selectedOpp)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5"
              >
                Apply Direct <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSelectedOpp(null)}
                className="px-5 py-3 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 font-bold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecommendationPage;
