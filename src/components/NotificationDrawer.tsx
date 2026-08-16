import React from 'react';
import { useEventContext } from '../context/EventContext';
import { Bell, CheckCheck, X, Calendar, AlertTriangle, Sparkles, Info } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export const NotificationDrawer: React.FC<Props> = ({ onClose }) => {
  const { notifications, markNotificationAsRead, markAllNotificationsRead, setActiveEventModal, events } = useEventContext();

  const getIcon = (type: string) => {
    switch (type) {
      case 'reminder':
        return <Bell className="w-4 h-4 text-violet-600" />;
      case 'alert':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'new_event':
        return <Sparkles className="w-4 h-4 text-emerald-600" />;
      default:
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  const handleNotificationClick = (eventId?: string, notifId?: string) => {
    if (notifId) markNotificationAsRead(notifId);
    if (eventId) {
      const found = events.find(e => e.id === eventId);
      if (found) {
        setActiveEventModal(found);
        onClose();
      }
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-violet-600" />
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Campus Notifications
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {notifications.some(n => !n.isRead) && (
            <button
              onClick={markAllNotificationsRead}
              className="text-[11px] font-semibold text-violet-600 hover:text-violet-800 flex items-center gap-1 hover:underline"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </button>
          )}
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="text-xs font-medium">No notifications yet</p>
          </div>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n.eventId, n.id)}
              className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                !n.isRead ? 'bg-violet-50/50 hover:bg-violet-100/40' : 'hover:bg-slate-50'
              }`}
            >
              <div className="mt-0.5 p-2 rounded-xl bg-white border border-slate-100 shadow-sm flex-shrink-0">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <h4 className={`text-xs font-bold truncate ${!n.isRead ? 'text-slate-900' : 'text-slate-700'}`}>
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                    {n.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {n.message}
                </p>
                {n.eventId && (
                  <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-violet-700">
                    <Calendar className="w-3 h-3" />
                    <span>View Event Details</span>
                  </div>
                )}
              </div>
              {!n.isRead && (
                <div className="w-2 h-2 rounded-full bg-violet-600 mt-2 flex-shrink-0" />
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
        <p className="text-[11px] text-slate-500 font-medium">
          Automatic reminders set 15 minutes before event start times.
        </p>
      </div>
    </div>
  );
};

export default NotificationDrawer;
