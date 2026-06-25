import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Search, 
  Bookmark, 
  Kanban, 
  Sparkles, 
  FileText, 
  User, 
  Sliders 
} from 'lucide-react';

const Sidebar = () => {
  const { user, isAdmin } = useAuth();

  if (!user) return null;

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Opportunities', path: '/opportunities', icon: Search },
    { name: 'Saved Opportunities', path: '/saved', icon: Bookmark },
    { name: 'Application Tracker', path: '/tracker', icon: Kanban },
    { name: 'AI Matches', path: '/recommendations', icon: Sparkles },
    { name: 'Resume Analysis', path: '/resume-analysis', icon: FileText },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  if (isAdmin) {
    links.push({ name: 'Admin Control', path: '/admin', icon: Sliders });
  }

  return (
    <aside className="w-64 border-r border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 hidden md:block flex-shrink-0 transition-colors duration-300">
      <div className="h-full flex flex-col justify-between py-6 px-4">
        {/* Navigation Menus */}
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-r-4 border-indigo-600' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-950 dark:hover:text-slate-100'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Info panel at bottom */}
        <div className="p-4 bg-gradient-to-tr from-indigo-900 to-indigo-800 dark:from-slate-800 dark:to-slate-800/50 rounded-2xl text-white shadow-xl shadow-indigo-950/20">
          <h4 className="text-xs uppercase tracking-wider font-extrabold text-indigo-300 dark:text-slate-400 mb-1">
            Student Platform
          </h4>
          <p className="text-xs leading-relaxed text-indigo-100 dark:text-slate-300">
            Keep your skills updated and parse your resume to trigger accurate matching scores!
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
