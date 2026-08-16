import React from 'react';
import { useEventContext } from '../context/EventContext';
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Building2, 
  Mail, 
  Phone, 
  Users, 
  Download, 
  Bell, 
  Bookmark, 
  Edit3, 
  Trash2, 
  CheckCircle,
  Share2,
  Sparkles,
  Tag
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { downloadEventICS } from '../utils/icsExport';

export const EventModal: React.FC = () => {
  const { 
    activeEventModal, 
    setActiveEventModal, 
    userRole, 
    openEditModal, 
    deleteEvent, 
    toggleStar, 
    toggleRSVP, 
    toggleReminder 
  } = useEventContext();

  if (!activeEventModal) return null;

  const event = activeEventModal;

  const handleExportICS = () => {
    downloadEventICS(event);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${event.title}"?`)) {
      deleteEvent(event.id);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), 'EEEE, MMMM d, yyyy');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        
        {/* Banner / Header */}
        <div className={`p-6 sm:p-8 bg-gradient-to-r ${event.bannerGradient || 'from-violet-900 to-indigo-900'} text-white relative`}>
          
          <button
            onClick={() => setActiveEventModal(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 text-white/80 hover:text-white hover:bg-black/40 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-3 pr-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-white border border-white/30">
                {event.category}
              </span>
              {event.isImportant && (
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-rose-500 text-white uppercase tracking-wider shadow-sm">
                  Important Academic Event
                </span>
              )}
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-violet-100">
                Audience: {event.targetAudience}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black leading-tight text-white">
              {event.title}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs text-violet-200 pt-1 font-medium">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-violet-300" />
                {formatDate(event.startDate)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-violet-300" />
                {event.startTime} - {event.endTime}
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[60vh] overflow-y-auto">
          
          {/* Quick Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Venue & Room</span>
              <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-violet-600 flex-shrink-0" />
                <span className="truncate">{event.venue} {event.roomNo ? `(${event.roomNo})` : ''}</span>
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Department</span>
              <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1 truncate">
                <Building2 className="w-3.5 h-3.5 text-violet-600 flex-shrink-0" />
                <span className="truncate">{event.department}</span>
              </p>
            </div>

            <div className="space-y-0.5 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">RSVP Status</span>
              <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>{event.rsvpsCount || 0} Attending {event.capacity ? `/ ${event.capacity}` : ''}</span>
              </p>
            </div>
          </div>

          {/* Speaker / Host section if present */}
          {event.speaker && (
            <div className="p-4 rounded-2xl bg-violet-50/60 border border-violet-100 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-violet-600 text-white flex-shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700">Keynote Speaker / Host</span>
                <p className="text-xs font-extrabold text-slate-900 mt-0.5">{event.speaker}</p>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              About This Event
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Tags if present */}
          {event.tags && event.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              <Tag className="w-3.5 h-3.5 text-slate-400 mr-1" />
              {event.tags.map(tag => (
                <span key={tag} className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Organizer & Contact Info */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              Organizer & Contact Info
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-400" />
                <span><strong>Organizer:</strong> {event.organizer}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <a href={`mailto:${event.contactEmail}`} className="text-violet-700 hover:underline">
                  {event.contactEmail}
                </a>
              </div>
              {event.contactPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{event.contactPhone}</span>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Action Bar Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          
          <div className="flex items-center gap-2">
            {/* Star button */}
            <button
              onClick={() => toggleStar(event.id)}
              className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                event.isStarred 
                  ? 'bg-amber-50 text-amber-700 border-amber-300' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${event.isStarred ? 'fill-amber-500 text-amber-500' : ''}`} />
              <span className="hidden sm:inline">{event.isStarred ? 'Saved' : 'Save'}</span>
            </button>

            {/* Reminder button */}
            <button
              onClick={() => toggleReminder(event.id)}
              className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                event.hasReminder 
                  ? 'bg-violet-100 text-violet-800 border-violet-300' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span className="hidden sm:inline">{event.hasReminder ? 'Reminder On' : 'Remind Me'}</span>
            </button>

            {/* Export iCal */}
            <button
              onClick={handleExportICS}
              className="p-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
              title="Download iCal (.ics) file"
            >
              <Download className="w-4 h-4 text-violet-600" />
              <span className="hidden sm:inline">Export .ics</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* RSVP toggle */}
            <button
              onClick={() => toggleRSVP(event.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                event.isRSVPed 
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm' 
                  : 'bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-500/20'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              <span>{event.isRSVPed ? 'Attending Event' : 'RSVP & Register'}</span>
            </button>

            {/* Admin Controls */}
            {userRole === 'admin' && (
              <>
                <button
                  onClick={() => openEditModal(event)}
                  className="p-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold transition-all"
                  title="Edit Event"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-2.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-xl text-xs font-bold transition-all"
                  title="Delete Event"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default EventModal;
