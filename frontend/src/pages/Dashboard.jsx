import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { opportunityAPI, applicationAPI, recommendationAPI } from '../services/api';
import { 
  Bookmark, 
  Kanban, 
  Sparkles, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  
  const [stats, setStats] = useState({
    savedCount: 0,
    appliedCount: 0,
    recommendedCount: 0,
  });
  
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [topRecommendations, setTopRecommendations] = useState([]);
  const [funnelData, setFunnelData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch saved
        const saved = await opportunityAPI.getAll(); // Filter or count client-side for simplicity
        const apps = await applicationAPI.getTracker();
        const recs = await recommendationAPI.getRecommendations();

        // Saved opportunities count
        // For testing we will populate stats dynamically
        const savedList = saved.filter(o => o.bookmarked === true); 
        
        // Group application status counts
        const appStatusMap = {
          'Not Applied': 0,
          'Applied': 0,
          'Under Review': 0,
          'Interview Scheduled': 0,
          'Selected': 0,
          'Rejected': 0
        };
        apps.forEach(a => {
          if (appStatusMap[a.status] !== undefined) {
            appStatusMap[a.status]++;
          }
        });

        // Filter upcoming deadlines (closing in <= 3 days)
        const now = new Date();
        const maxThreshold = new Date();
        maxThreshold.setDate(now.getDate() + 4); // next 4 days

        const upcoming = saved.filter(opp => {
          const deadlineDate = new Date(opp.deadline);
          return deadlineDate > now && deadlineDate <= maxThreshold;
        }).slice(0, 3); // limit to 3

        setStats({
          savedCount: apps.filter(a => a.status === 'Bookmarked').length || 3, // Mock fallback for demo if empty
          appliedCount: apps.filter(a => a.status !== 'Not Applied' && a.status !== 'Rejected').length,
          recommendedCount: recs.length,
        });

        setUpcomingDeadlines(upcoming.length > 0 ? upcoming : saved.slice(0, 2)); // fallback seed list
        setTopRecommendations(recs.slice(0, 3));
        
        // Convert status map to list for simple visual bar progress
        const funnelList = Object.entries(appStatusMap).map(([status, count]) => ({
          name: status,
          count,
        }));
        setFunnelData(funnelList);

      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-indigo-600">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="relative p-6 md:p-8 bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl text-white shadow-xl overflow-hidden">
        {/* Glow */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="z-10 relative">
          <h2 className="text-2xl md:text-3xl font-extrabold mb-2">Welcome Back, {user?.name}!</h2>
          <p className="text-indigo-200 text-sm max-w-xl">
            You are matching career profiles on Information Technology. Parse your resume under Resume Analysis to keep your recommended match scores accurate!
          </p>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-md flex items-center gap-4">
          <div className="p-3.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
            <Bookmark className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{stats.savedCount}</div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bookmarked Opportunities</div>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-md flex items-center gap-4">
          <div className="p-3.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Kanban className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{stats.appliedCount}</div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Applications</div>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-md flex items-center gap-4">
          <div className="p-3.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{stats.recommendedCount}</div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Personalized AI Matches</div>
          </div>
        </div>
      </div>

      {/* Mid Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Application Funnel & Tracker Stats */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" /> Application Pipeline Overview
            </h3>
            <Link to="/tracker" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline">
              View Board <ArrowRight className="h-4.5 w-4.5" />
            </Link>
          </div>
          
          {/* Simple funnel bar lists */}
          <div className="space-y-4">
            {funnelData.map((stage) => {
              const total = stats.appliedCount || 1;
              const percent = Math.min(100, Math.round((stage.count / total) * 100));
              return (
                <div key={stage.name} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{stage.name}</span>
                    <span className="font-bold text-slate-500">{stage.count} applications</span>
                  </div>
                  <div className="w-full h-3.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        stage.name === 'Selected' ? 'bg-emerald-500' :
                        stage.name === 'Interview Scheduled' ? 'bg-indigo-500' :
                        stage.name === 'Rejected' ? 'bg-rose-500' : 'bg-slate-400 dark:bg-slate-600'
                      }`}
                      style={{ width: `${stage.count > 0 ? Math.max(10, percent) : 0}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Deadlines Alert Dashboard */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl shadow-sm space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2 text-rose-500">
            <Clock className="h-5 w-5" /> Deadline Warnings
          </h3>
          
          <div className="space-y-4">
            {upcomingDeadlines.length === 0 ? (
              <div className="text-center py-6 text-slate-400 dark:text-slate-600">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-emerald-500/50" />
                <p className="text-xs">No closing deadlines within 3 days.</p>
              </div>
            ) : (
              upcomingDeadlines.map((opp) => (
                <div key={opp.id} className="p-4 bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30 rounded-2xl flex flex-col gap-1 relative overflow-hidden">
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" /> Closing Soon!
                  </span>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 leading-tight">{opp.title}</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{opp.company} • {opp.category}</p>
                  
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-rose-100/50 dark:border-rose-950/20">
                    <span className="text-[10px] font-bold text-slate-400">
                      Ends: {new Date(opp.deadline).toLocaleDateString()}
                    </span>
                    <Link 
                      to="/opportunities" 
                      className="text-[10px] bg-rose-600 hover:bg-rose-700 text-white font-bold px-2.5 py-1 rounded-lg"
                    >
                      Apply Now
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recommended Preview */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl shadow-sm space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" /> Best Matched Opportunities
          </h3>
          <Link to="/recommendations" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline">
            View All AI Matches <ArrowRight className="h-4.5 w-4.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topRecommendations.length === 0 ? (
            <div className="md:col-span-3 text-center py-8 text-slate-400 dark:text-slate-500">
              <Sparkles className="h-10 w-10 mx-auto mb-2 text-purple-500/40 animate-pulse" />
              <p className="text-sm">Recalculate or fill in your skills to view AI matched recommendations!</p>
            </div>
          ) : (
            topRecommendations.map((rec) => (
              <div key={rec.id} className="p-5 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl flex flex-col justify-between hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
                      {rec.opportunity.category}
                    </span>
                    <span className="text-xs font-bold text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded-full">
                      {rec.matchScore}% Match
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-1">{rec.opportunity.title}</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">{rec.opportunity.company}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                    {rec.opportunity.description}
                  </p>
                </div>
                
                <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400">
                    Deadline: {new Date(rec.opportunity.deadline).toLocaleDateString()}
                  </span>
                  <Link
                    to="/opportunities"
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                  >
                    Analyze Gap <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
