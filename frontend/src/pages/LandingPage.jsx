import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  GraduationCap, 
  Search, 
  Kanban, 
  Sparkles, 
  Bell, 
  TrendingUp, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();

  const features = [
    {
      title: 'Unified Search & Filters',
      description: 'Discover jobs, internships, hackathons, and scholarships all sorted by closing deadlines.',
      icon: Search,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      title: 'AI Resume Analyzer',
      description: 'Upload your resume PDF to instantly extract education, skills, and projects into your profile.',
      icon: Sparkles,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Kanban Application Tracker',
      description: 'Track your application status stages from Applied and Interview to Selected or Rejected.',
      icon: Kanban,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Intelligent Deadline Alerts',
      description: 'Never miss an opportunity with email notifications sent 48 hours prior to deadline closures.',
      icon: Bell,
      color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300 relative overflow-hidden">
      {/* Decorative Glow Elements */}
      <div className="glow-bg absolute top-[-10%] left-[-20%] w-[600px] h-[600px] rounded-full bg-indigo-600/10"></div>
      <div className="glow-bg absolute bottom-[-10%] right-[-20%] w-[600px] h-[600px] rounded-full bg-purple-600/10"></div>

      {/* Header/Nav */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600 rounded-xl text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent dark:from-indigo-400 dark:to-indigo-200">
              OptiIntel
            </span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/25 transition-all"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/25 transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12 md:py-24 max-w-5xl mx-auto z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse">
          <Sparkles className="h-4 w-4" /> AI-Powered Career Platform
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6">
          Unlock Career Success with{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-pink-400">
            Student Opportunity Intelligence
          </span>
        </h1>
        <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-3xl mb-10 leading-relaxed">
          The ultimate unified workspace where students discover scholarships, internships, hackathons, and workshops. Parse your resume, track application stages, and get real-time match statistics.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to={user ? "/dashboard" : "/register"}
            className="flex items-center justify-center gap-2 text-base font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl shadow-xl shadow-indigo-600/35 transition-all duration-200 group"
          >
            Get Started Free <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-base font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 px-8 py-4 rounded-2xl shadow-md transition-all"
          >
            Explore Platform Demo
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 py-16 bg-white/50 dark:bg-slate-900/50 border-t border-slate-200/50 dark:border-slate-800/50 z-10 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-bold mb-4">Everything You Need in One Hub</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              Customized learning paths, interactive job filters, and reminder agents built to maximize student placement rates.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-md hover:shadow-lg transition-all duration-300 group">
                  <div className={`p-3 rounded-xl inline-block mb-4 ${feature.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-lg mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="px-6 py-16 max-w-7xl mx-auto text-center z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="text-3xl md:text-5xl font-black text-indigo-600 dark:text-indigo-400 mb-2">98%</div>
            <p className="text-xs uppercase tracking-widest font-extrabold text-slate-400">Match Accuracy</p>
          </div>
          <div>
            <div className="text-3xl md:text-5xl font-black text-indigo-600 dark:text-indigo-400 mb-2">5,000+</div>
            <p className="text-xs uppercase tracking-widest font-extrabold text-slate-400">Active Students</p>
          </div>
          <div>
            <div className="text-3xl md:text-5xl font-black text-indigo-600 dark:text-indigo-400 mb-2">12,000+</div>
            <p className="text-xs uppercase tracking-widest font-extrabold text-slate-400">Opportunities Scraped</p>
          </div>
          <div>
            <div className="text-3xl md:text-5xl font-black text-indigo-600 dark:text-indigo-400 mb-2">0</div>
            <p className="text-xs uppercase tracking-widest font-extrabold text-slate-400">Missed Deadlines</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 px-6 text-center text-sm border-t border-slate-200/50 dark:border-slate-800/50 text-slate-400 dark:text-slate-600 bg-white/40 dark:bg-slate-950/40">
        <div className="flex items-center justify-center gap-2 mb-2 text-indigo-600/70 dark:text-indigo-400/50">
          <ShieldCheck className="h-5 w-5" /> 
          <span className="font-semibold text-slate-700 dark:text-slate-300">OptiIntel Intelligence Engine v1.0</span>
        </div>
        <p>© 2026 Student Opportunity Intelligence Platform. Designed with Antigravity.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
