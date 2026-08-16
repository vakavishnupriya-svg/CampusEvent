import React from 'react';
import { useEventContext } from '../context/EventContext';
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Filter, 
  X,
  Sparkles,
  Check
} from 'lucide-react';
import { format, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays } from 'date-fns';
import { EventCategory } from '../types/event';

const CATEGORIES: { label: string; value: EventCategory | 'All'; color: string; activeColor: string }[] = [
  { label: 'All Categories', value: 'All', color: 'bg-slate-100 text-slate-700 hover:bg-slate-200', activeColor: 'bg-slate-900 text-white' },
  { label: 'Academic', value: 'Academic', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100', activeColor: 'bg-blue-600 text-white' },
  { label: 'Cultural', value: 'Cultural', color: 'bg-pink-50 text-pink-700 hover:bg-pink-100', activeColor: 'bg-pink-600 text-white' },
  { label: 'Sports', value: 'Sports', color: 'bg-amber-50 text-amber-700 hover:bg-amber-100', activeColor: 'bg-amber-600 text-white' },
  { label: 'Workshop', value: 'Workshop', color: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100', activeColor: 'bg-emerald-600 text-white' },
  { label: 'Seminar', value: 'Seminar', color: 'bg-cyan-50 text-cyan-700 hover:bg-cyan-100', activeColor: 'bg-cyan-600 text-white' },
  { label: 'Meeting', value: 'Meeting', color: 'bg-purple-50 text-purple-700 hover:bg-purple-100', activeColor: 'bg-purple-600 text-white' },
  { label: 'Exam', value: 'Exam', color: 'bg-rose-50 text-rose-700 hover:bg-rose-100', activeColor: 'bg-rose-600 text-white' },
  { label: 'Holiday', value: 'Holiday', color: 'bg-violet-50 text-violet-700 hover:bg-violet-100', activeColor: 'bg-violet-600 text-white' }
];

const DEPARTMENTS = [
  'All',
  'Computer Science',
  'Electrical Engineering',
  'Student Affairs',
  'Sports',
  'Academics',
  'Administration',
  'Placement Cell',
  'Research'
];

export const CalendarHeader: React.FC = () => {
  const { 
    currentDate, 
    setCurrentDate, 
    selectedView, 
    filterOptions, 
    setFilterOptions 
  } = useEventContext();

  const handlePrev = () => {
    if (selectedView === 'month') setCurrentDate(subMonths(currentDate, 1));
    else if (selectedView === 'week') setCurrentDate(subWeeks(currentDate, 1));
    else if (selectedView === 'day') setCurrentDate(subDays(currentDate, 1));
  };

  const handleNext = () => {
    if (selectedView === 'month') setCurrentDate(addMonths(currentDate, 1));
    else if (selectedView === 'week') setCurrentDate(addWeeks(currentDate, 1));
    else if (selectedView === 'day') setCurrentDate(addDays(currentDate, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const getTitleText = () => {
    if (selectedView === 'month') return format(currentDate, 'MMMM yyyy');
    if (selectedView === 'week') return `Week of ${format(currentDate, 'MMM d, yyyy')}`;
    if (selectedView === 'day') return format(currentDate, 'EEEE, MMMM d, yyyy');
    return 'Admin Management Dashboard';
  };

  const isFiltered = 
    filterOptions.searchQuery !== '' || 
    filterOptions.selectedCategory !== 'All' || 
    filterOptions.selectedDepartment !== 'All' ||
    filterOptions.selectedAudience !== 'All' ||
    filterOptions.onlyStarred ||
    filterOptions.onlyImportant;

  const resetFilters = () => {
    setFilterOptions({
      searchQuery: '',
      selectedCategory: 'All',
      selectedDepartment: 'All',
      selectedAudience: 'All',
      onlyStarred: false,
      onlyImportant: false,
    });
  };

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
      
      {/* Top Bar: Nav Controls & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Navigation buttons + Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={handlePrev}
              className="p-1.5 hover:bg-white rounded-lg text-slate-700 hover:shadow-sm transition-all"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1 text-xs font-bold text-slate-700 hover:bg-white rounded-lg hover:shadow-sm transition-all"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 hover:bg-white rounded-lg text-slate-700 hover:shadow-sm transition-all"
              title="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
            {getTitleText()}
          </h2>
        </div>

        {/* Search Input & Dept Select */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          
          {/* Search bar */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search title, venue, host, tags..."
              value={filterOptions.searchQuery}
              onChange={(e) => setFilterOptions(prev => ({ ...prev, searchQuery: e.target.value }))}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:bg-white transition-all"
            />
            {filterOptions.searchQuery && (
              <button
                onClick={() => setFilterOptions(prev => ({ ...prev, searchQuery: '' }))}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Department Filter Selector */}
          <div className="relative">
            <select
              value={filterOptions.selectedDepartment}
              onChange={(e) => setFilterOptions(prev => ({ ...prev, selectedDepartment: e.target.value }))}
              className="pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 appearance-none cursor-pointer"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.filter(d => d !== 'All').map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <Filter className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          {/* Target Audience Selector */}
          <div className="relative hidden lg:block">
            <select
              value={filterOptions.selectedAudience}
              onChange={(e) => setFilterOptions(prev => ({ ...prev, selectedAudience: e.target.value }))}
              className="pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 appearance-none cursor-pointer"
            >
              <option value="All">All Audience</option>
              <option value="Students">Students Only</option>
              <option value="Faculty">Faculty Only</option>
              <option value="Postgraduates">PG Scholars</option>
            </select>
          </div>

          {/* Reset Filters button if active */}
          {isFiltered && (
            <button
              onClick={resetFilters}
              className="px-3 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold rounded-xl flex items-center gap-1 transition-all"
              title="Reset all active filters"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

        </div>

      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap mr-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-violet-500" /> Category:
        </span>

        {CATEGORIES.map(cat => {
          const isActive = filterOptions.selectedCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => setFilterOptions(prev => ({ ...prev, selectedCategory: cat.value }))}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isActive ? cat.activeColor + ' shadow-sm scale-105 ring-2 ring-offset-1 ring-violet-400' : cat.color
              }`}
            >
              {isActive && <Check className="w-3 h-3" />}
              {cat.label}
            </button>
          );
        })}
      </div>

    </div>
  );
};

export default CalendarHeader;
