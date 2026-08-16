import React from 'react';
import { useEventContext } from '../context/EventContext';
import { 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  format, 
  isToday, 
  isSameDay 
} from 'date-fns';
import { CollegeEvent } from '../types/event';
import { Clock, MapPin, Plus, Star } from 'lucide-react';

export const CalendarWeekView: React.FC = () => {
  const { currentDate, filteredEvents, setActiveEventModal, openCreateModal, userRole } = useEventContext();

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      
      {/* 7 Column Layout Header */}
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80 divide-x divide-slate-200">
        {days.map(day => {
          const isDayToday = isToday(day);
          return (
            <div 
              key={day.toString()} 
              className={`py-3 px-2 text-center flex flex-col items-center justify-center ${
                isDayToday ? 'bg-violet-50/70' : ''
              }`}
            >
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {format(day, 'EEE')}
              </span>
              <span className={`text-sm font-black mt-0.5 w-7 h-7 rounded-full flex items-center justify-center ${
                isDayToday ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-800'
              }`}>
                {format(day, 'd')}
              </span>
            </div>
          );
        })}
      </div>

      {/* 7 Columns Content Grid */}
      <div className="grid grid-cols-7 divide-x divide-slate-100 min-h-[450px]">
        {days.map(day => {
          const dayFormatted = format(day, 'yyyy-MM-dd');
          const dayEvents = filteredEvents.filter(e => e.startDate === dayFormatted);
          const isDayToday = isToday(day);

          return (
            <div
              key={day.toString()}
              className={`p-2 space-y-2 flex flex-col justify-between ${
                isDayToday ? 'bg-violet-50/20' : 'bg-white'
              }`}
            >
              {/* List of events */}
              <div className="space-y-2 flex-1">
                {dayEvents.length === 0 ? (
                  <div className="h-24 flex items-center justify-center text-center">
                    <span className="text-[11px] text-slate-300 font-medium italic">No events</span>
                  </div>
                ) : (
                  dayEvents.map(evt => (
                    <div
                      key={evt.id}
                      onClick={() => setActiveEventModal(evt)}
                      className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-violet-300 hover:shadow-md transition-all cursor-pointer space-y-1.5 group"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-violet-100 text-violet-800 border border-violet-200">
                          {evt.category}
                        </span>
                        {evt.isStarred && (
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500 flex-shrink-0" />
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-violet-700">
                        {evt.title}
                      </h4>

                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                        <Clock className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span>{evt.startTime}</span>
                      </div>

                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium truncate">
                        <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{evt.venue}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add event button */}
              {userRole === 'admin' && (
                <button
                  onClick={() => openCreateModal(dayFormatted)}
                  className="w-full py-1.5 border border-dashed border-slate-200 hover:border-violet-300 hover:bg-violet-50 text-slate-400 hover:text-violet-700 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              )}

            </div>
          );
        })}
      </div>

    </div>
  );
};

export default CalendarWeekView;
