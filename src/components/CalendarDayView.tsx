import React from 'react';
import { useEventContext } from '../context/EventContext';
import { format, isToday } from 'date-fns';
import { CollegeEvent } from '../types/event';
import { Clock, MapPin, User, Users, Plus, Star, Tag, Bookmark } from 'lucide-react';

const HOURS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00'
];

export const CalendarDayView: React.FC = () => {
  const { currentDate, filteredEvents, setActiveEventModal, openCreateModal, userRole, toggleStar, toggleRSVP } = useEventContext();

  const formattedSelectedDate = format(currentDate, 'yyyy-MM-dd');
  const dayEvents = filteredEvents.filter(e => e.startDate === formattedSelectedDate);
  const isDayToday = isToday(currentDate);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      
      {/* Day Overview Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-violet-50 via-purple-50 to-indigo-50 border border-violet-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-700">
              Daily Schedule
            </span>
            {isDayToday && (
              <span className="px-2 py-0.5 rounded-full bg-violet-600 text-white text-[10px] font-extrabold uppercase">
                Today
              </span>
            )}
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {format(currentDate, 'EEEE, MMMM d, yyyy')}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-2xl font-black text-violet-900">{dayEvents.length}</p>
            <p className="text-xs text-slate-500 font-medium">Scheduled Events</p>
          </div>

          {userRole === 'admin' && (
            <button
              onClick={() => openCreateModal(formattedSelectedDate)}
              className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Event Today</span>
            </button>
          )}
        </div>
      </div>

      {/* Hourly Timeline */}
      <div className="divide-y divide-slate-100 relative">
        {HOURS.map(hour => {
          // Find events starting in this hour slot
          const slotEvents = dayEvents.filter(e => {
            const eventHour = e.startTime.split(':')[0];
            const slotHour = hour.split(':')[0];
            return eventHour === slotHour;
          });

          return (
            <div key={hour} className="py-4 grid grid-cols-12 gap-4 items-start group">
              
              {/* Hour Label */}
              <div className="col-span-3 sm:col-span-2 text-right pr-4 border-r border-slate-200">
                <span className="text-xs font-bold text-slate-500 font-mono">
                  {hour}
                </span>
              </div>

              {/* Event slot area */}
              <div className="col-span-9 sm:col-span-10 min-h-[50px] space-y-3">
                {slotEvents.length === 0 ? (
                  <div className="h-full flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs text-slate-300 font-medium">No event at {hour}</span>
                    {userRole === 'admin' && (
                      <button
                        onClick={() => openCreateModal(formattedSelectedDate)}
                        className="text-xs font-bold text-violet-600 hover:underline flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Schedule Event
                      </button>
                    )}
                  </div>
                ) : (
                  slotEvents.map(evt => (
                    <div
                      key={evt.id}
                      onClick={() => setActiveEventModal(evt)}
                      className="p-4 rounded-2xl border border-violet-100 bg-white hover:bg-violet-50/40 hover:border-violet-300 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-100 text-violet-800 border border-violet-200">
                            {evt.category}
                          </span>
                          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {evt.startTime} - {evt.endTime}
                          </span>
                        </div>

                        <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => toggleStar(evt.id)}
                            className={`p-1.5 rounded-lg border transition-all ${
                              evt.isStarred 
                                ? 'bg-amber-50 border-amber-300 text-amber-600' 
                                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
                            }`}
                            title="Star event"
                          >
                            <Bookmark className={`w-4 h-4 ${evt.isStarred ? 'fill-amber-500 text-amber-500' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-extrabold text-slate-900">
                        {evt.title}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {evt.description}
                      </p>

                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-violet-600" />
                            {evt.venue} {evt.roomNo ? `(${evt.roomNo})` : ''}
                          </span>
                          {evt.speaker && (
                            <span className="flex items-center gap-1 font-medium hidden sm:flex">
                              <User className="w-3.5 h-3.5 text-slate-400" />
                              {evt.speaker}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 font-semibold text-slate-500">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            {evt.rsvpsCount || 0} Attending
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};

export default CalendarDayView;
