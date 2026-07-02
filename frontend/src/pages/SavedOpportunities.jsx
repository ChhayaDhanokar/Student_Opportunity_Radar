import React, { useState, useEffect } from 'react';
import { opportunityAPI } from '../services/api';
import { ensureAbsoluteUrl, isValidUrl } from '../utils/url';
import { Bookmark, Building2, Calendar, Trash2, ExternalLink, Loader2, Sparkles } from 'lucide-react';

const SavedOpportunities = () => {
  const [savedOpps, setSavedOpps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const data = await opportunityAPI.getSaved();
      setSavedOpps(data);
    } catch (err) {
      console.error('Failed to load bookmarked opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleRemove = async (id) => {
    setRemovingId(id);
    try {
      await opportunityAPI.unbookmark(id);
      setSavedOpps(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
    } finally {
      setRemovingId(null);
    }
  };

  const handleApply = async (opp) => {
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
      console.error('Tracker sync failed:', err);
      const link = ensureAbsoluteUrl(opp.link);
      if (isValidUrl(link)) {
        window.open(link, '_blank');
      } else {
        window.open(opp.link, '_blank');
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Saved Opportunities</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review bookmarks, check application requirements, and launch external forms when ready to apply.
        </p>
      </div>

      {loading ? (
        <div className="flex h-[40vh] items-center justify-center text-blue-600">
          <Loader2 className="h-10 w-10 animate-spin" />
        </div>
      ) : savedOpps.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          <Bookmark className="h-12 w-12 mx-auto text-slate-400 mb-3" />
          <h3 className="font-bold text-lg">No saved bookmarks</h3>
          <p className="text-sm text-slate-450 dark:text-slate-500 mt-1 max-w-sm mx-auto">
            Opportunities you bookmark from the Discover directory will appear here for easy access.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedOpps.map((opp) => (
            <div
              key={opp.id}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-slate-350 dark:hover:border-slate-700 transition-all group"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
                    {opp.category}
                  </span>
                  
                  <button
                    onClick={() => handleRemove(opp.id)}
                    disabled={removingId === opp.id}
                    className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
                    title="Remove Bookmark"
                  >
                    {removingId === opp.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <h3 className="font-bold text-lg text-slate-850 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-450 transition-colors line-clamp-1">
                  {opp.title}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 mt-1 mb-4">
                  <Building2 className="h-4 w-4" /> {opp.company}
                </div>

                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed mb-4">
                  {opp.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {opp.requirements.split(',').map((req, idx) => (
                    <span key={idx} className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-medium">
                      {req.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> Ends: {new Date(opp.deadline).toLocaleDateString()}
                </span>
                
                <button
                  onClick={() => handleApply(opp)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm"
                >
                  Apply <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedOpportunities;
