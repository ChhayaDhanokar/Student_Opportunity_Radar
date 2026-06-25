import React, { useState, useEffect } from 'react';
import { applicationAPI } from '../services/api';
import { Kanban, Loader2, ArrowRightLeft, Sparkles, Building2, Eye } from 'lucide-react';

const COLUMNS = [
  { id: 'Not Applied', title: 'Not Applied', color: 'bg-slate-500/10 text-slate-650 border-slate-200' },
  { id: 'Applied', title: 'Applied', color: 'bg-blue-500/10 text-blue-650 border-blue-200' },
  { id: 'Under Review', title: 'Under Review', color: 'bg-amber-500/10 text-amber-650 border-amber-200' },
  { id: 'Interview Scheduled', title: 'Interview', color: 'bg-purple-500/10 text-purple-650 border-purple-200' },
  { id: 'Selected', title: 'Selected ✓', color: 'bg-emerald-500/10 text-emerald-650 border-emerald-200' },
  { id: 'Rejected', title: 'Rejected ✗', color: 'bg-rose-500/10 text-rose-650 border-rose-200' },
];

const ApplicationTracker = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTracker = async () => {
    setLoading(true);
    try {
      const data = await applicationAPI.getTracker();
      setApplications(data);
    } catch (err) {
      console.error('Failed to load application tracker:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracker();
  }, []);

  const handleStatusChange = async (oppId, newStatus) => {
    setUpdatingId(oppId);
    try {
      await applicationAPI.updateStatus(oppId, newStatus);
      // Update local state directly
      setApplications((prev) =>
        prev.map((app) =>
          app.opportunity.id === oppId ? { ...app, status: newStatus } : app
        )
      );
    } catch (err) {
      console.error('Failed to update application status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Group applications by status column
  const getAppsForColumn = (columnId) => {
    return applications.filter((app) => app.status === columnId);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Application Tracker</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your recruitment pipeline. Shift status cards as you progress from submissions to interviews and selections.
        </p>
      </div>

      {loading ? (
        <div className="flex h-[40vh] items-center justify-center text-indigo-600">
          <Loader2 className="h-10 w-10 animate-spin" />
        </div>
      ) : (
        /* Kanban Board Scrollable Canvas */
        <div className="flex gap-6 overflow-x-auto pb-6 select-none -mx-6 px-6 scrollbar-thin">
          {COLUMNS.map((col) => {
            const apps = getAppsForColumn(col.id);
            return (
              <div
                key={col.id}
                className="w-80 flex-shrink-0 bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/80 p-4 rounded-3xl flex flex-col h-[75vh]"
              >
                {/* Column Title */}
                <div className={`p-3 rounded-2xl border text-sm font-bold flex justify-between items-center mb-4 ${col.color}`}>
                  <span>{col.title}</span>
                  <span className="text-xs bg-white dark:bg-slate-900 px-2 py-0.5 rounded-md shadow-sm">
                    {apps.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {apps.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-650 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                      Empty column
                    </div>
                  ) : (
                    apps.map((app) => (
                      <div
                        key={app.id}
                        className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-3 group hover:border-slate-300 dark:hover:border-slate-700 transition-all relative overflow-hidden"
                      >
                        {updatingId === app.opportunity.id && (
                          <div className="absolute inset-0 bg-white/70 dark:bg-slate-950/70 flex items-center justify-center z-10">
                            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                          </div>
                        )}
                        <div>
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-850 rounded text-slate-500">
                            {app.opportunity.category}
                          </span>
                          <h4 className="font-bold text-sm text-slate-850 dark:text-slate-100 mt-2 leading-snug line-clamp-2">
                            {app.opportunity.title}
                          </h4>
                          <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1">
                            <Building2 className="h-3.5 w-3.5" /> {app.opportunity.company}
                          </p>
                        </div>

                        {/* Status Shift Selector */}
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                          <ArrowRightLeft className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app.opportunity.id, e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 rounded-xl px-2 py-1.5 text-xs font-semibold outline-none focus:border-indigo-500"
                          >
                            {COLUMNS.map((item) => (
                              <option key={item.id} value={item.id}>
                                Move to: {item.title}
                              </option>
                            ))}
                          </select>
                        </div>

                      </div>
                    ))
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ApplicationTracker;
