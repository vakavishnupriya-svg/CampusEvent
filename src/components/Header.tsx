import React, { useState, useEffect } from 'react';
import { useEventContext } from '../context/EventContext';
import { 
  Calendar, 
  Plus, 
  Bell, 
  ShieldCheck, 
  UserCheck, 
  RotateCcw,
  Sparkles,
  LayoutDashboard,
  CalendarDays,
  SlidersHorizontal,
  Bookmark,
  Moon,
  Sun
} from 'lucide-react';
import NotificationDrawer from './NotificationDrawer';

export const Header: React.FC = () => {
  const { 
    userRole, 
    setUserRole, 
    unreadNotifCount, 
    openCreateModal, 
    resetToMockData,
    selectedView,
    setSelectedView,
    filterOptions,
    setFilterOptions
  } = useEventContext();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize dark mode from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setIsDarkMode(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    localStorage.setItem('darkMode', String(newDarkMode));
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700/50 shadow-sm dark:shadow-lg transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-violet-500/25 ring-2 ring-violet-200">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-violet-950 to-purple-900">
                  CampusEvent
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider text-violet-700 bg-violet-100 rounded-full uppercase border border-violet-200">
                  HUB
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Internal College Event Calendar
              </p>
            </div>
          </div>

          {/* Navigation View Modes */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/50 p-1 rounded-xl border border-slate-200 dark:border-slate-700/50">
            <button
              onClick={() => setSelectedView('month')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                selectedView === 'month' 
                  ? 'bg-white text-violet-700 shadow-sm border border-slate-200/60' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Month
            </button>

            <button
              onClick={() => setSelectedView('week')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                selectedView === 'week' 
                  ? 'bg-white text-violet-700 shadow-sm border border-slate-200/60' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Week
            </button>

            <button
              onClick={() => setSelectedView('day')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                selectedView === 'day' 
                  ? 'bg-white text-violet-700 shadow-sm border border-slate-200/60' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Day
            </button>

            {userRole === 'admin' && (
              <button
                onClick={() => setSelectedView('admin')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedView === 'admin' 
                    ? 'bg-violet-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Admin Panel
              </button>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all dark:bg-slate-800/50"
              title="Toggle Dark Mode"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Quick Star Filter Button */}
            <button
              onClick={() => setFilterOptions(prev => ({ ...prev, onlyStarred: !prev.onlyStarred }))}
              title={filterOptions.onlyStarred ? "Showing Starred Events" : "Show Saved Events"}
              className={`p-2 rounded-xl border text-xs font-medium transition-all flex items-center gap-1.5 ${
                filterOptions.onlyStarred 
                  ? 'bg-amber-50 text-amber-700 border-amber-300 ring-2 ring-amber-200/50' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${filterOptions.onlyStarred ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
              <span className="hidden lg:inline text-xs font-semibold">
                {filterOptions.onlyStarred ? 'Starred' : 'Saved'}
              </span>
            </button>

            {/* Role Switcher Pill */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setUserRole('admin')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  userRole === 'admin'
                    ? 'bg-violet-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Switch to Administrator / Coordinator View"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </button>
              <button
                onClick={() => setUserRole('student')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  userRole === 'student'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Switch to Student / Faculty View (Read-Only)"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Student/Faculty</span>
              </button>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <NotificationDrawer onClose={() => setIsNotifOpen(false)} />
              )}
            </div>

            {/* Add Event Button (Visible in Admin role or desktop) */}
            {userRole === 'admin' && (
              <button
                onClick={() => openCreateModal()}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-xs font-bold rounded-xl shadow-md shadow-violet-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Event</span>
              </button>
            )}

            {/* Demo Reset Data Button */}
            <button
              onClick={() => {
                if (window.confirm('Reset events to initial campus sample data?')) {
                  resetToMockData();
                }
              }}
              title="Reset Sample Demo Data"
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all hidden xl:flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;
