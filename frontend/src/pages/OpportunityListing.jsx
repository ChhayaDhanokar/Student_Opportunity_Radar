import React, { useState, useEffect } from 'react';
import { opportunityAPI, recommendationAPI } from '../services/api';
import { ensureAbsoluteUrl, isValidUrl } from '../utils/url';
import { 
  Search, 
  Bookmark, 
  BookmarkCheck, 
  Calendar, 
  Building2, 
  ExternalLink,
  Sparkles,
  BookOpen,
  HelpCircle,
  Loader2,
  X
} from 'lucide-react';

const OpportunityListing = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [bookmarkingId, setBookmarkingId] = useState(null);

  // Detail Drawer state
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [gapAnalysis, setGapAnalysis] = useState(null);
  const [gapLoading, setGapLoading] = useState(false);

  const categories = ['Internship', 'Job', 'Hackathon', 'Scholarship', 'Competition', 'Workshop'];

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const data = await opportunityAPI.getAll({
        search,
        category,
        sortBy,
      });
      setOpportunities(data);
    } catch (err) {
      console.error('Error fetching opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, [category, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOpportunities();
  };

  const handleBookmarkToggle = async (id, currentBookmarked) => {
    setBookmarkingId(id);
    try {
      if (currentBookmarked) {
        await opportunityAPI.unbookmark(id);
      } else {
        await opportunityAPI.bookmark(id);
      }
      // Reload opportunities in list
      fetchOpportunities();
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    } finally {
      setBookmarkingId(null);
    }
  };

  const handleApplyClick = async (opp) => {
    try {
      // Set to Applied in tracker
      await opportunityAPI.apply(opp.id, 'Applied');
      // Normalize URL and open in new tab
      const link = ensureAbsoluteUrl(opp.link);
      if (isValidUrl(link)) {
        window.open(link, '_blank');
      } else {
        console.warn('Invalid opportunity link:', opp.link);
        // still attempt to open raw link as fallback
        window.open(opp.link, '_blank');
      }
    } catch (err) {
      console.error('Apply state save failed:', err);
      const link = ensureAbsoluteUrl(opp.link);
      if (isValidUrl(link)) {
        window.open(link, '_blank');
      } else {
        window.open(opp.link, '_blank');
      }
    }
  };

  const handleViewDetails = async (opp) => {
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

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Discover Opportunities</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Search and apply to verified career avenues. View compatibility metrics and detailed skills gap suggestions.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keyword (e.g. Google, Python, Remote)..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:border-blue-500 outline-none text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition-all"
          >
            Find
          </button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 outline-none text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 outline-none text-sm"
          >
            <option value="">Sort By (Default)</option>
            <option value="deadline">Closing Date (Earliest)</option>
            <option value="deadlineDesc">Closing Date (Latest)</option>
            <option value="company">Company (A-Z)</option>
            <option value="title">Role Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex h-[40vh] items-center justify-center text-blue-600">
          <Loader2 className="h-10 w-10 animate-spin" />
        </div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
          <HelpCircle className="h-12 w-12 mx-auto text-slate-400 mb-2" />
          <p className="text-slate-500">No opportunities matched your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.map((opp) => {
            const isSaved = Boolean(opp.bookmarked);
            return (
              <div
                key={opp.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between hover:shadow-lg transition-all group relative overflow-hidden"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg">
                      {opp.category}
                    </span>
                    <button
                      onClick={() => handleBookmarkToggle(opp.id, isSaved)}
                      disabled={bookmarkingId === opp.id}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <Bookmark className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-450 transition-colors line-clamp-1 mb-1">
                    {opp.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-450 dark:text-slate-500 mb-3">
                    <Building2 className="h-4 w-4" /> {opp.company}
                  </div>
                  
                  {/* Brief requirements preview */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {opp.requirements.split(',').slice(0, 3).map((r, i) => (
                      <span key={i} className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-medium">
                        {r.trim()}
                      </span>
                    ))}
                    {opp.requirements.split(',').length > 3 && (
                      <span className="text-[10px] text-slate-400">+{opp.requirements.split(',').length - 3} more</span>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Closes: {new Date(opp.deadline).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => handleViewDetails(opp)}
                    className="text-xs font-bold text-blue-600 dark:text-blue-450 hover:underline"
                  >
                    View & Match
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail & Gap Analysis Modal */}
      {selectedOpp && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/55 backdrop-blur-sm">
          <div className="w-full max-w-xl h-screen bg-white dark:bg-slate-900 p-6 md:p-8 flex flex-col justify-between shadow-2xl relative overflow-y-auto animate-slide-in">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedOpp(null)}
              className="absolute top-6 right-6 p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="space-y-6">
              {/* Categorization details */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-450 bg-blue-500/10 px-3 py-1 rounded-full">
                  {selectedOpp.category}
                </span>
                <h3 className="font-extrabold text-xl md:text-2xl mt-3 text-slate-800 dark:text-slate-100">
                  {selectedOpp.title}
                </h3>
                <p className="text-sm font-semibold text-slate-400 dark:text-slate-500 mt-1">
                  {selectedOpp.company}
                </p>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h4 className="font-bold text-sm uppercase text-slate-400 tracking-wider">About Opportunity</h4>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-355">
                  {selectedOpp.description}
                </p>
              </div>

              {/* Technical Requirements */}
              <div className="space-y-2">
                <h4 className="font-bold text-sm uppercase text-slate-400 tracking-wider">Skills Required</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedOpp.requirements.split(',').map((req, idx) => (
                    <span key={idx} className="text-xs bg-slate-105 dark:bg-slate-800 px-3 py-1 rounded-full font-medium">
                      {req.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* AI Skill Gap Analysis Section */}
              <div className="p-5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
                <h4 className="font-bold text-sm flex items-center gap-2 text-blue-600 dark:text-blue-450">
                  <Sparkles className="h-5 w-5" /> Compatibility Analysis
                </h4>

                {gapLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  </div>
                ) : gapAnalysis ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-medium">Profile Compatibility:</span>
                      <span className="font-bold text-blue-600 text-base">{gapAnalysis.match_score}% Match</span>
                    </div>

                    {/* Missing skills check */}
                    {gapAnalysis.missing_skills && gapAnalysis.missing_skills.length > 0 ? (
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-rose-500">Missing Skills ({gapAnalysis.missing_skills.length}):</span>
                        <div className="flex flex-wrap gap-1.5">
                          {gapAnalysis.missing_skills.map((s) => (
                            <span key={s} className="text-[10px] bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-445 px-2.5 py-1 rounded-lg border border-rose-100/50">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-emerald-500 block">✓ You satisfy all tech skill requirements!</span>
                    )}

                    {/* Learning pathway if missing */}
                    {gapAnalysis.learning_path && gapAnalysis.learning_path.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-800/50 space-y-2">
                        <span className="text-xs font-bold text-blue-600 flex items-center gap-1">
                          <BookOpen className="h-4 w-4" /> Suggested Learning Pathways:
                        </span>
                        <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                          {gapAnalysis.learning_path.map((path, i) => (
                            <div key={i} className="p-3 bg-white dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 rounded-xl space-y-1">
                              <h5 className="font-bold text-xs">{path.title} ({path.duration})</h5>
                              <p className="text-[10px] text-slate-550 dark:text-slate-400">{path.project}</p>
                              {path.resources && path.resources.map((res, ri) => (
                                <a
                                  key={ri}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-blue-600 hover:underline block font-semibold mt-1"
                                >
                                  → Link: {res.name}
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

            {/* Bottom Actions */}
            <div className="flex gap-4 mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <button
                onClick={() => handleApplyClick(selectedOpp)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-sm"
              >
                Apply Direct <ExternalLink className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSelectedOpp(null)}
                className="px-5 py-3 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-355 font-bold rounded-xl text-sm"
              >
                Close Panel
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default OpportunityListing;
