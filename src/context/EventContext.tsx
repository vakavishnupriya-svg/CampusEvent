import React, { createContext, useContext, useState, useEffect } from 'react';
import { CollegeEvent, EventCategory, UserRole, ViewMode, NotificationItem, FilterOptions } from '../types/event';
import { INITIAL_MOCK_EVENTS, INITIAL_NOTIFICATIONS } from '../data/mockEvents';
import confetti from 'canvas-confetti';

interface EventContextType {
  events: CollegeEvent[];
  filteredEvents: CollegeEvent[];
  selectedView: ViewMode;
  setSelectedView: (view: ViewMode) => void;
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  filterOptions: FilterOptions;
  setFilterOptions: React.Dispatch<React.SetStateAction<FilterOptions>>;
  notifications: NotificationItem[];
  unreadNotifCount: number;
  activeEventModal: CollegeEvent | null;
  setActiveEventModal: (event: CollegeEvent | null) => void;
  isFormModalOpen: boolean;
  setIsFormModalOpen: (open: boolean) => void;
  editingEvent: CollegeEvent | null;
  setEditingEvent: (event: CollegeEvent | null) => void;
  
  // Actions
  addEvent: (eventData: Omit<CollegeEvent, 'id' | 'status'>) => void;
  updateEvent: (event: CollegeEvent) => void;
  deleteEvent: (id: string) => void;
  toggleStar: (id: string) => void;
  toggleRSVP: (id: string) => void;
  toggleReminder: (id: string) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetToMockData: () => void;
  openCreateModal: (defaultDate?: string) => void;
  openEditModal: (event: CollegeEvent) => void;
}

const STORAGE_KEY_EVENTS = 'campus_events_data_v1';
const STORAGE_KEY_NOTIFS = 'campus_notifs_data_v1';
const STORAGE_KEY_ROLE = 'campus_user_role_v1';

const defaultFilterOptions: FilterOptions = {
  searchQuery: '',
  selectedCategory: 'All',
  selectedDepartment: 'All',
  selectedAudience: 'All',
  onlyStarred: false,
  onlyImportant: false,
};

const EventContext = createContext<EventContextType | undefined>(undefined);

export const EventProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<CollegeEvent[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_EVENTS);
      return stored ? JSON.parse(stored) : INITIAL_MOCK_EVENTS;
    } catch {
      return INITIAL_MOCK_EVENTS;
    }
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_NOTIFS);
      return stored ? JSON.parse(stored) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [userRole, setUserRoleState] = useState<UserRole>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_ROLE) as UserRole;
      return stored || 'admin';
    } catch {
      return 'admin';
    }
  });

  const [selectedView, setSelectedView] = useState<ViewMode>('month');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [filterOptions, setFilterOptions] = useState<FilterOptions>(defaultFilterOptions);

  const [activeEventModal, setActiveEventModal] = useState<CollegeEvent | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingEvent, setEditingEvent] = useState<CollegeEvent | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(notifications));
  }, [notifications]);

  const setUserRole = (role: UserRole) => {
    setUserRoleState(role);
    localStorage.setItem(STORAGE_KEY_ROLE, role);
  };

  // Filtered events calculation
  const filteredEvents = events.filter(evt => {
    // Search Query
    if (filterOptions.searchQuery.trim() !== '') {
      const q = filterOptions.searchQuery.toLowerCase();
      const matchesSearch = 
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q) ||
        evt.organizer.toLowerCase().includes(q) ||
        evt.department.toLowerCase().includes(q) ||
        (evt.speaker && evt.speaker.toLowerCase().includes(q)) ||
        (evt.tags && evt.tags.some(t => t.toLowerCase().includes(q)));
      
      if (!matchesSearch) return false;
    }

    // Category Filter
    if (filterOptions.selectedCategory !== 'All' && evt.category !== filterOptions.selectedCategory) {
      return false;
    }

    // Department Filter
    if (filterOptions.selectedDepartment !== 'All' && evt.department !== filterOptions.selectedDepartment) {
      return false;
    }

    // Target Audience Filter
    if (filterOptions.selectedAudience !== 'All' && evt.targetAudience !== filterOptions.selectedAudience && evt.targetAudience !== 'All') {
      return false;
    }

    // Starred Filter
    if (filterOptions.onlyStarred && !evt.isStarred) {
      return false;
    }

    // Important Filter
    if (filterOptions.onlyImportant && !evt.isImportant) {
      return false;
    }

    return true;
  });

  const unreadNotifCount = notifications.filter(n => !n.isRead).length;

  const addEvent = (eventData: Omit<CollegeEvent, 'id' | 'status'>) => {
    const newId = `evt-${Date.now()}`;
    const newEvent: CollegeEvent = {
      ...eventData,
      id: newId,
      status: 'Upcoming',
      rsvpsCount: eventData.rsvpsCount || 0
    };
    
    setEvents(prev => [newEvent, ...prev]);

    // Push notification
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      eventId: newId,
      title: 'New College Event Published',
      message: `"${newEvent.title}" has been scheduled for ${newEvent.startDate} at ${newEvent.venue}.`,
      timestamp: 'Just now',
      type: 'new_event',
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Celebration effect
    try {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    } catch {
      // fallback
    }
  };

  const updateEvent = (updated: CollegeEvent) => {
    setEvents(prev => prev.map(e => e.id === updated.id ? updated : e));
    if (activeEventModal?.id === updated.id) {
      setActiveEventModal(updated);
    }
  };

  const deleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    if (activeEventModal?.id === id) {
      setActiveEventModal(null);
    }
  };

  const toggleStar = (id: string) => {
    setEvents(prev => prev.map(e => {
      if (e.id === id) {
        const nextStarred = !e.isStarred;
        return { ...e, isStarred: nextStarred };
      }
      return e;
    }));
    if (activeEventModal?.id === id) {
      setActiveEventModal(prev => prev ? { ...prev, isStarred: !prev.isStarred } : null);
    }
  };

  const toggleRSVP = (id: string) => {
    setEvents(prev => prev.map(e => {
      if (e.id === id) {
        const isRSVPed = !e.isRSVPed;
        const currentCount = e.rsvpsCount || 0;
        const nextCount = isRSVPed ? currentCount + 1 : Math.max(0, currentCount - 1);
        
        if (isRSVPed) {
          try {
            confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
          } catch {
            // fallback
          }
        }
        return { ...e, isRSVPed, rsvpsCount: nextCount };
      }
      return e;
    }));
    if (activeEventModal?.id === id) {
      setActiveEventModal(prev => {
        if (!prev) return null;
        const isRSVPed = !prev.isRSVPed;
        const nextCount = isRSVPed ? (prev.rsvpsCount || 0) + 1 : Math.max(0, (prev.rsvpsCount || 0) - 1);
        return { ...prev, isRSVPed, rsvpsCount: nextCount };
      });
    }
  };

  const toggleReminder = (id: string) => {
    setEvents(prev => prev.map(e => {
      if (e.id === id) {
        const nextHasReminder = !e.hasReminder;
        return { ...e, hasReminder: nextHasReminder };
      }
      return e;
    }));
    if (activeEventModal?.id === id) {
      setActiveEventModal(prev => prev ? { ...prev, hasReminder: !prev.hasReminder } : null);
    }
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const resetToMockData = () => {
    setEvents(INITIAL_MOCK_EVENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEY_EVENTS);
    localStorage.removeItem(STORAGE_KEY_NOTIFS);
  };

  const openCreateModal = (defaultDate?: string) => {
    setEditingEvent(null);
    if (defaultDate) {
      setEditingEvent({
        id: '',
        title: '',
        category: 'Academic',
        startDate: defaultDate,
        startTime: '09:00',
        endDate: defaultDate,
        endTime: '11:00',
        venue: 'Main Building',
        roomNo: '',
        organizer: 'Department of Student Affairs',
        department: 'Academics',
        description: '',
        contactEmail: 'contact@university.edu',
        contactPhone: '+1 (555) 000-0000',
        targetAudience: 'All',
        status: 'Upcoming',
        capacity: 100,
        rsvpsCount: 0
      } as CollegeEvent);
    }
    setIsFormModalOpen(true);
  };

  const openEditModal = (event: CollegeEvent) => {
    setEditingEvent(event);
    setIsFormModalOpen(true);
  };

  return (
    <EventContext.Provider value={{
      events,
      filteredEvents,
      selectedView,
      setSelectedView,
      currentDate,
      setCurrentDate,
      userRole,
      setUserRole,
      filterOptions,
      setFilterOptions,
      notifications,
      unreadNotifCount,
      activeEventModal,
      setActiveEventModal,
      isFormModalOpen,
      setIsFormModalOpen,
      editingEvent,
      setEditingEvent,
      addEvent,
      updateEvent,
      deleteEvent,
      toggleStar,
      toggleRSVP,
      toggleReminder,
      markNotificationAsRead,
      markAllNotificationsRead,
      resetToMockData,
      openCreateModal,
      openEditModal
    }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEventContext = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEventContext must be used within an EventProvider');
  }
  return context;
};
