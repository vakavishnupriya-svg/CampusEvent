import React, { useState, useEffect } from 'react';
import { useEventContext } from '../context/EventContext';
import { CollegeEvent, EventCategory, TargetAudience } from '../types/event';
import { X, Calendar, Clock, MapPin, Building2, User, Mail, Phone, Tag, Check } from 'lucide-react';

const CATEGORIES: EventCategory[] = [
  'Academic', 'Cultural', 'Sports', 'Workshop', 
  'Seminar', 'Meeting', 'Exam', 'Holiday'
];

const DEPARTMENTS = [
  'Computer Science',
  'Electrical Engineering',
  'Student Affairs',
  'Sports',
  'Academics',
  'Administration',
  'Placement Cell',
  'Research'
];

const AUDIENCES: TargetAudience[] = ['All', 'Students', 'Faculty', 'Staff', 'Postgraduates'];

export const EventFormModal: React.FC = () => {
  const { isFormModalOpen, setIsFormModalOpen, editingEvent, addEvent, updateEvent } = useEventContext();

  const [formData, setFormData] = useState<Partial<CollegeEvent>>({
    title: '',
    category: 'Academic',
    startDate: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endDate: new Date().toISOString().split('T')[0],
    endTime: '12:00',
    venue: '',
    roomNo: '',
    organizer: '',
    department: 'Computer Science',
    description: '',
    contactEmail: '',
    contactPhone: '',
    speaker: '',
    targetAudience: 'All',
    isImportant: false,
    capacity: 100,
    tags: []
  });

  const [tagsInput, setTagsInput] = useState('');

  useEffect(() => {
    if (editingEvent && editingEvent.id) {
      setFormData(editingEvent);
      setTagsInput((editingEvent.tags || []).join(', '));
    } else if (editingEvent && editingEvent.startDate) {
      // Create with default date
      setFormData(prev => ({
        ...prev,
        ...editingEvent,
        title: '',
        venue: 'Main Building',
        organizer: 'Department Coordinator',
        contactEmail: 'events@university.edu',
        contactPhone: '+1 (555) 000-1122'
      }));
      setTagsInput('');
    } else {
      // Reset form
      setFormData({
        title: '',
        category: 'Academic',
        startDate: new Date().toISOString().split('T')[0],
        startTime: '10:00',
        endDate: new Date().toISOString().split('T')[0],
        endTime: '12:00',
        venue: 'University Hall',
        roomNo: '',
        organizer: 'Student Affairs',
        department: 'Computer Science',
        description: '',
        contactEmail: 'admin@university.edu',
        contactPhone: '+1 (555) 123-4567',
        speaker: '',
        targetAudience: 'All',
        isImportant: false,
        capacity: 150,
        tags: []
      });
      setTagsInput('');
    }
  }, [editingEvent, isFormModalOpen]);

  if (!isFormModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.startDate || !formData.venue) {
      alert('Please fill out Title, Date, and Venue.');
      return;
    }

    const processedTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);

    if (editingEvent && editingEvent.id) {
      updateEvent({
        ...editingEvent,
        ...formData,
        tags: processedTags
      } as CollegeEvent);
    } else {
      addEvent({
        ...formData,
        tags: processedTags
      } as Omit<CollegeEvent, 'id' | 'status'>);
    }

    setIsFormModalOpen(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">
              {editingEvent && editingEvent.id ? 'Edit College Event' : 'Schedule New College Event'}
            </h2>
            <p className="text-xs text-slate-400">
              Fill out the details below to update the official campus schedule.
            </p>
          </div>
          <button
            onClick={() => setIsFormModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs text-slate-700">
          
          {/* Title */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Event Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Annual AI & Robotics Summit 2026"
              value={formData.title || ''}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:bg-white text-xs font-semibold"
            />
          </div>

          {/* Category & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value as EventCategory })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Department</label>
              <select
                value={formData.department}
                onChange={e => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={formData.startDate || ''}
                onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Start Time</label>
              <input
                type="time"
                required
                value={formData.startTime || ''}
                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">End Date</label>
              <input
                type="date"
                value={formData.endDate || formData.startDate || ''}
                onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">End Time</label>
              <input
                type="time"
                value={formData.endTime || ''}
                onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>
          </div>

          {/* Venue & Room */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-800 mb-1">
                Venue Location <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Main Auditorium, Science Block"
                value={formData.venue || ''}
                onChange={e => setFormData({ ...formData, venue: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Room / Hall No</label>
              <input
                type="text"
                placeholder="e.g. Hall A1"
                value={formData.roomNo || ''}
                onChange={e => setFormData({ ...formData, roomNo: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>
          </div>

          {/* Speaker & Target Audience */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Speaker / Guest Host</label>
              <input
                type="text"
                placeholder="e.g. Dr. Aris Thorne"
                value={formData.speaker || ''}
                onChange={e => setFormData({ ...formData, speaker: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Target Audience</label>
              <select
                value={formData.targetAudience}
                onChange={e => setFormData({ ...formData, targetAudience: e.target.value as TargetAudience })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                {AUDIENCES.map(aud => (
                  <option key={aud} value={aud}>{aud}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Organizer & Email & Capacity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Organizer</label>
              <input
                type="text"
                placeholder="e.g. Dept of Computer Science"
                value={formData.organizer || ''}
                onChange={e => setFormData({ ...formData, organizer: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Contact Email</label>
              <input
                type="email"
                placeholder="events@university.edu"
                value={formData.contactEmail || ''}
                onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Capacity</label>
              <input
                type="number"
                placeholder="200"
                value={formData.capacity || 100}
                onChange={e => setFormData({ ...formData, capacity: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">Event Description</label>
            <textarea
              rows={3}
              placeholder="Provide event overview, topics, prerequisites, guidelines..."
              value={formData.description || ''}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-violet-500"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">Tags (comma separated)</label>
            <input
              type="text"
              placeholder="AI, Robotics, Keynote, Innovation"
              value={tagsInput}
              onChange={e => setTagsInput(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
            />
          </div>

          {/* Checkboxes */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isImportant || false}
                onChange={e => setFormData({ ...formData, isImportant: e.target.checked })}
                className="w-4 h-4 text-violet-600 rounded focus:ring-violet-500"
              />
              <span className="font-bold text-slate-800">
                Mark as Featured / Highlighted Academic Event
              </span>
            </label>
          </div>

          {/* Modal Footer Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-extrabold rounded-xl shadow-md flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{editingEvent && editingEvent.id ? 'Save Changes' : 'Publish Event'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default EventFormModal;
