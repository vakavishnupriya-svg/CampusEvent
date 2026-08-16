import React from 'react';
import { useEventContext } from '../context/EventContext';
import { 
  CalendarDays, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  Bookmark, 
  TrendingUp,
  Plus
} from 'lucide-react';
import { format } from 'date-fns';

export const DashboardStats: React.FC = () => {
  const { events, userRole, openCreateModal, filterOptions, setFilterOptions } = useEventContext();

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const totalEvents = events.length;
  const todaysEvents = events.filter(e => e.startDate === todayStr);
  const upcomingEvents = events.filter(e => e.startDate >= todayStr && e.status !== 'Completed');
  const completedEvents = events.filter(e => e.status === 'Completed' || e.startDate < todayStr);
  const starredEvents = events.filter(e => e.isStarred);

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-900 via-indigo-900 to-purple-950 dark:from-violet-950/80 dark:via-indigo-950/80 dark:to-purple-950/80 text-white p-6 sm:p-8 shadow-xl shadow-violet-950/20 border border-violet-800/40 dark:border-violet-700/30 dark:shadow-violet-950/50">
        
        {/* Subtle Decorative Background Glows */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-80 h-80 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-violet-200 border border-white/15 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>Campus Internal Portal • {format(new Date(), 'EEEE, MMMM d, yyyy')}</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Welcome to College Event Hub
            </h1>

            <p className="text-sm text-violet-200/90 max-w-2xl leading-relaxed">
              Explore academic dates, seminars, exams, workshops, and sports matches across all departments. Track schedules, set reminders, and export events seamlessly.
            </p>
          </div>

          {/* Quick Actions / Role Highlight */}
          <div className="flex flex-wrap items-center gap-3">
            {userRole === 'admin' ? (
              <button
                onClick={() => openCreateModal()}
                className="px-5 py-3 bg-white text-violet-950 hover:bg-violet-50 text-xs font-bold rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
              >
                <Plus className="w-4 h-4 text-violet-700" />
                <span>Create New Event</span>
              </button>
            ) : (
              <div className="px-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-xs text-violet-100 font-medium flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Student / Faculty View Active</span>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        
        {/* Total Events */}
        <div className="bg-white dark:bg-slate-800/50 dark:border-slate-700/50 p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-violet-500/10 transition-all dark:hover:border-violet-500/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Events</span>
            <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{totalEvents}</span>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> Scheduled
            </span>
          </div>
        </div>

        {/* Today's Events */}
        <div className="bg-white dark:bg-slate-800/50 dark:border-slate-700/50 p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-amber-500/10 transition-all dark:hover:border-amber-500/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Happening Today</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{todaysEvents.length}</span>
            {todaysEvents.length > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/30 text-amber-800 dark:text-amber-300 text-[10px] font-bold animate-pulse">
                Active Now
              </span>
            ) : (
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">None today</span>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white dark:bg-slate-800/50 dark:border-slate-700/50 p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-blue-500/10 transition-all dark:hover:border-blue-500/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Upcoming</span>
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{upcomingEvents.length}</span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Next 30 days</span>
          </div>
        </div>

        {/* Completed Events */}
        <div className="bg-white dark:bg-slate-800/50 dark:border-slate-700/50 p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-emerald-500/10 transition-all dark:hover:border-emerald-500/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Completed</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{completedEvents.length}</span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Past schedule</span>
          </div>
        </div>

        {/* Saved / Starred Events */}
        <div 
          onClick={() => setFilterOptions(prev => ({ ...prev, onlyStarred: !prev.onlyStarred }))}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            filterOptions.onlyStarred 
              ? 'bg-amber-50/80 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/50 ring-2 ring-amber-200 dark:ring-amber-500/30' 
              : 'bg-white dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/50 hover:border-amber-300 dark:hover:border-amber-500/50 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-amber-500/10'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Saved / Starred</span>
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400">
              <Bookmark className={`w-4 h-4 ${filterOptions.onlyStarred ? 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400' : ''}`} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{starredEvents.length}</span>
            <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-400">
              {filterOptions.onlyStarred ? 'Filtering...' : 'Click to view'}
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};

export default DashboardStats;
