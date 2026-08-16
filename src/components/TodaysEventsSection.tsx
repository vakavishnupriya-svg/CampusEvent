import React from 'react';
import { useEventContext } from '../context/EventContext';
import { format } from 'date-fns';
import { Clock, MapPin, Sparkles, Bookmark, User, ChevronRight, CheckCircle } from 'lucide-react';

export const TodaysEventsSection: React.FC = () => {
  const { events, setActiveEventModal, toggleStar, toggleRSVP } = useEventContext();

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todaysEvents = events.filter(e => e.startDate === todayStr);

  if (todaysEvents.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto">
          <Sparkles className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">No Events Scheduled Today</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Enjoy your clear academic schedule or browse upcoming workshops, seminars, and sports tournaments in the calendar below.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
            Happening Today ({todaysEvents.length})
          </h3>
        </div>
        <span className="text-xs font-bold text-violet-700 bg-violet-50 px-3 py-1 rounded-full border border-violet-200">
          {format(new Date(), 'MMM d, yyyy')}
        </span>
      </div>

      {/* Events List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {todaysEvents.map(evt => {
          const isHappeningNow = evt.status === 'Happening Now';
          return (
            <div
              key={evt.id}
              onClick={() => setActiveEventModal(evt)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 relative overflow-hidden group ${
                isHappeningNow 
                  ? 'bg-gradient-to-br from-violet-50/90 via-purple-50/50 to-white border-violet-300 shadow-md ring-2 ring-violet-400/30' 
                  : 'bg-white border-slate-200 hover:border-violet-200 hover:shadow-md'
              }`}
            >
              {isHappeningNow && (
                <div className="absolute top-0 right-0 px-3 py-1 bg-violet-600 text-white font-extrabold text-[10px] uppercase rounded-bl-xl shadow-xs">
                  Happening Now
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pr-16">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                  {evt.category}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-violet-700 transition-colors line-clamp-1">
                  {evt.title}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                  {evt.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <div className="flex items-center gap-1 font-semibold">
                  <Clock className="w-3.5 h-3.5 text-violet-600" />
                  <span>{evt.startTime} - {evt.endTime}</span>
                </div>

                <div className="flex items-center gap-1 text-slate-500 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate max-w-[120px]">{evt.venue}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleRSVP(evt.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                    evt.isRSVPed 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                      : 'bg-violet-600 text-white hover:bg-violet-700'
                  }`}
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{evt.isRSVPed ? 'Attending' : 'RSVP Now'}</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStar(evt.id);
                  }}
                  className="p-1.5 text-slate-400 hover:text-amber-500 rounded-lg hover:bg-slate-100"
                >
                  <Bookmark className={`w-4 h-4 ${evt.isStarred ? 'fill-amber-500 text-amber-500' : ''}`} />
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};

export default TodaysEventsSection;
