import React, { useState } from 'react';
import { useEventContext } from '../context/EventContext';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  isToday 
} from 'date-fns';
import { CollegeEvent, EventCategory } from '../types/event';
import { Plus, Bookmark, Star, Clock, MapPin, X } from 'lucide-react';

const CATEGORY_STYLES: Record<EventCategory, { bg: string; text: string; dot: string }> = {
  Academic: { bg: 'bg-blue-50 hover:bg-blue-100 border-blue-200', text: 'text-blue-800', dot: 'bg-blue-500' },
  Cultural: { bg: 'bg-pink-50 hover:bg-pink-100 border-pink-200', text: 'text-pink-800', dot: 'bg-pink-500' },
  Sports: { bg: 'bg-amber-50 hover:bg-amber-100 border-amber-200', text: 'text-amber-800', dot: 'bg-amber-500' },
  Workshop: { bg: 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200', text: 'text-emerald-800', dot: 'bg-emerald-500' },
  Seminar: { bg: 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200', text: 'text-cyan-800', dot: 'bg-cyan-500' },
  Meeting: { bg: 'bg-purple-50 hover:bg-purple-100 border-purple-200', text: 'text-purple-800', dot: 'bg-purple-500' },
  Exam: { bg: 'bg-rose-50 hover:bg-rose-100 border-rose-200', text: 'text-rose-800', dot: 'bg-rose-600' },
  Holiday: { bg: 'bg-violet-50 hover:bg-violet-100 border-violet-200', text: 'text-violet-800', dot: 'bg-violet-600' }
};

export const CalendarMonthView: React.FC = () => {
  const { 
    currentDate, 
    filteredEvents, 
    setActiveEventModal, 
    openCreateModal, 
    userRole,
    setCurrentDate,
    setSelectedView
  } = useEventContext();

  const [overflowDate, setOverflowDate] = useState<{ date: Date; events: CollegeEvent[] } | null>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 }); // Sunday
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden relative">
      
      {/* Days of Week Header */}
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80 text-center py-3">
        {weekDays.map(day => (
          <div key={day} className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 bg-slate-100/50">
        {days.map((day) => {
          const dayFormatted = format(day, 'yyyy-MM-dd');
          const dayEvents = filteredEvents.filter(e => e.startDate === dayFormatted);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isDayToday = isToday(day);

          const maxVisible = 3;
          const overflowCount = dayEvents.length - maxVisible;

          return (
            <div
              key={day.toString()}
              className={`min-h-[120px] sm:min-h-[135px] p-1.5 sm:p-2 transition-colors relative group flex flex-col justify-between ${
                !isCurrentMonth ? 'bg-slate-50/60 text-slate-400' : 'bg-white text-slate-800'
              } ${isDayToday ? 'ring-2 ring-violet-500 ring-inset bg-violet-50/20' : ''}`}
            >
              {/* Day Cell Header */}
              <div className="flex items-center justify-between mb-1">
                <span
                  onClick={() => {
                    setCurrentDate(day);
                    setSelectedView('day');
                  }}
                  className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                    isDayToday
                      ? 'bg-violet-600 text-white shadow-md shadow-violet-500/30'
                      : isCurrentMonth
                      ? 'hover:bg-slate-100 text-slate-700'
                      : 'text-slate-400'
                  }`}
                  title="Click to view daily timeline"
                >
                  {format(day, 'd')}
                </span>

                {/* Plus button for quick event addition in Admin mode */}
                {userRole === 'admin' && (
                  <button
                    onClick={() => openCreateModal(dayFormatted)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-violet-700 hover:bg-violet-100 rounded-lg transition-all"
                    title={`Add event on ${format(day, 'MMM d')}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Event Pills */}
              <div className="space-y-1 flex-1 overflow-hidden">
                {dayEvents.slice(0, maxVisible).map(evt => {
                  const style = CATEGORY_STYLES[evt.category] || CATEGORY_STYLES.Academic;
                  return (
                    <div
                      key={evt.id}
                      onClick={() => setActiveEventModal(evt)}
                      className={`px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-all flex items-center justify-between gap-1 shadow-2xs truncate ${style.bg} ${style.text}`}
                    >
                      <div className="flex items-center gap-1 min-w-0 truncate">
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${style.dot}`} />
                        <span className="truncate">{evt.title}</span>
                      </div>

                      {evt.isStarred && (
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500 flex-shrink-0" />
                      )}
                    </div>
                  );
                })}

                {/* Overflow trigger */}
                {overflowCount > 0 && (
                  <button
                    onClick={() => setOverflowDate({ date: day, events: dayEvents })}
                    className="w-full text-left px-2 py-0.5 rounded text-[10px] font-bold text-violet-700 hover:bg-violet-100/70 transition-colors flex items-center justify-between"
                  >
                    <span>+{overflowCount} more events</span>
                  </button>
                )}
              </div>

              {/* Bottom indicators */}
              {dayEvents.length > 0 && (
                <div className="mt-1 flex items-center gap-1 justify-end">
                  <span className="text-[10px] font-semibold text-slate-400">
                    {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Overflow Modal Popover */}
      {overflowDate && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Events on {format(overflowDate.date, 'EEEE, MMMM d, yyyy')}
                </h3>
                <p className="text-xs text-slate-500">
                  {overflowDate.events.length} total events scheduled for this day
                </p>
              </div>
              <button
                onClick={() => setOverflowDate(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1">
              {overflowDate.events.map(evt => {
                const style = CATEGORY_STYLES[evt.category] || CATEGORY_STYLES.Academic;
                return (
                  <div
                    key={evt.id}
                    onClick={() => {
                      setOverflowDate(null);
                      setActiveEventModal(evt);
                    }}
                    className={`p-3 rounded-2xl border cursor-pointer hover:shadow-md transition-all ${style.bg}`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${style.bg} ${style.text} border border-current/20`}>
                        {evt.category}
                      </span>
                      <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {evt.startTime} - {evt.endTime}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 mb-1">
                      {evt.title}
                    </h4>

                    <div className="flex items-center gap-2 text-[11px] text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {evt.venue}
                      </span>
                      <span>• {evt.department}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {userRole === 'admin' && (
              <button
                onClick={() => {
                  const dateStr = format(overflowDate.date, 'yyyy-MM-dd');
                  setOverflowDate(null);
                  openCreateModal(dateStr);
                }}
                className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Event on This Date</span>
              </button>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default CalendarMonthView;
