import React, { useState } from 'react';
import { useEventContext } from '../context/EventContext';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Download, 
  ShieldCheck, 
  Calendar, 
  MapPin, 
  Users, 
  Bookmark, 
  Filter, 
  CheckCircle,
  RotateCcw
} from 'lucide-react';
import { CollegeEvent } from '../types/event';
import { format } from 'date-fns';

export const AdminPanel: React.FC = () => {
  const { events, openCreateModal, openEditModal, deleteEvent, resetToMockData } = useEventContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  const filteredAdminEvents = events.filter(e => {
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      const matches = 
        e.title.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.organizer.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q);
      if (!matches) return false;
    }
    if (selectedCat !== 'All' && e.category !== selectedCat) return false;
    return true;
  });

  const exportCSV = () => {
    const headers = ['ID', 'Title', 'Category', 'Department', 'Start Date', 'Start Time', 'Venue', 'Organizer', 'RSVPs Count', 'Status'];
    const rows = events.map(e => [
      `"${e.id}"`,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category}"`,
      `"${e.department}"`,
      `"${e.startDate}"`,
      `"${e.startTime}"`,
      `"${e.venue}"`,
      `"${e.organizer}"`,
      e.rsvpsCount || 0,
      `"${e.status}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `college_events_summary_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-violet-600 text-white shadow-md shadow-violet-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Campus Event Coordinator Admin Panel
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Manage internal college events, track participation, edit schedules, and export reports.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
          >
            <Download className="w-4 h-4 text-violet-600" />
            <span>Export CSV Report</span>
          </button>

          <button
            onClick={() => openCreateModal()}
            className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search events, organizers..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedCat}
            onChange={e => setSelectedCat(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-violet-500"
          >
            <option value="All">All Categories</option>
            <option value="Academic">Academic</option>
            <option value="Cultural">Cultural</option>
            <option value="Sports">Sports</option>
            <option value="Workshop">Workshop</option>
            <option value="Seminar">Seminar</option>
            <option value="Meeting">Meeting</option>
            <option value="Exam">Exam</option>
            <option value="Holiday">Holiday</option>
          </select>
        </div>
      </div>

      {/* Admin Events Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-extrabold border-b border-slate-200">
              <th className="py-3 px-4">Event Details</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Date & Time</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4 text-center">RSVPs</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredAdminEvents.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                  No matching events found.
                </td>
              </tr>
            ) : (
              filteredAdminEvents.map(evt => (
                <tr key={evt.id} className="hover:bg-slate-50/80 transition-colors">
                  
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{evt.title}</div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      Dept: {evt.department} • Host: {evt.organizer}
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800 border border-violet-200">
                      {evt.category}
                    </span>
                  </td>

                  <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">
                    <div>{evt.startDate}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{evt.startTime} - {evt.endTime}</div>
                  </td>

                  <td className="py-3 px-4 text-slate-700 font-medium truncate max-w-[150px]">
                    {evt.venue}
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-violet-700">
                    {evt.rsvpsCount || 0}
                  </td>

                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEditModal(evt)}
                        className="p-1.5 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                        title="Edit Event"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${evt.title}"?`)) {
                            deleteEvent(evt.id);
                          }
                        }}
                        className="p-1.5 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors"
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default AdminPanel;
