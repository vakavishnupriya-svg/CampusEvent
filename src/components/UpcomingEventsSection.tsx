import React from 'react';
import { useEventContext } from '../context/EventContext';
import { format, differenceInDays, parseISO } from 'date-fns';
import { Calendar, Clock, MapPin, Sparkles, Bookmark, UserCheck, ArrowRight } from 'lucide-react';

export const UpcomingEventsSection: React.FC = () => {
  const { events, setActiveEventModal, toggleStar } = useEventContext();

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const upcomingEvents = events
    .filter(e => e.startDate > todayStr)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 6);

  if (upcomingEvents.length === 0) return null;

  const getCountdownLabel = (dateStr: string) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const target = parseISO(dateStr);
      const diff = differenceInDays(target, today);
      if (diff === 1) return 'Tomorrow';
      if (diff > 1) return `In ${diff} Days`;
      return 'Upcoming';
    } catch {
      return 'Upcoming';
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-violet-600" />
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
            Upcoming Highlights & Key Dates
          </h3>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Showing next {upcomingEvents.length} events
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {upcomingEvents.map(evt => {
          const countdown = getCountdownLabel(evt.startDate);
          return (
            <div
              key={evt.id}
              onClick={() => setActiveEventModal(evt)}
              className="p-5 rounded-2xl border border-slate-200/80 bg-white hover:bg-slate-50/50 hover:border-violet-300 hover:shadow-md transition-all cursor-pointer space-y-3 relative flex flex-col justify-between group"
            >
              
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-violet-100 text-violet-800 border border-violet-200">
                    {evt.category}
                  </span>

                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    {countdown}
                  </span>
                </div>

                <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-violet-700 transition-colors line-clamp-2 leading-snug">
                  {evt.title}
                </h4>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {evt.description}
                </p>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-violet-600" />
                    {format(parseISO(evt.startDate), 'MMM d, yyyy')}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {evt.startTime}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1 truncate max-w-[180px]">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{evt.venue}</span>
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(evt.id);
                    }}
                    className="p-1 text-slate-400 hover:text-amber-500 rounded-lg"
                  >
                    <Bookmark className={`w-4 h-4 ${evt.isStarred ? 'fill-amber-500 text-amber-500' : ''}`} />
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};

export default UpcomingEventsSection;
