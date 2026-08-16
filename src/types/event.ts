export type EventCategory = 
  | 'Academic' 
  | 'Cultural' 
  | 'Sports' 
  | 'Workshop' 
  | 'Seminar' 
  | 'Meeting' 
  | 'Exam' 
  | 'Holiday';

export type UserRole = 'admin' | 'student' | 'faculty';

export type ViewMode = 'month' | 'week' | 'day' | 'admin';

export type TargetAudience = 'All' | 'Students' | 'Faculty' | 'Staff' | 'Postgraduates';

export interface CollegeEvent {
  id: string;
  title: string;
  category: EventCategory;
  startDate: string; // ISO string format YYYY-MM-DD
  startTime: string; // e.g. "09:30"
  endDate: string;   // ISO string format YYYY-MM-DD
  endTime: string;   // e.g. "11:30"
  venue: string;
  roomNo?: string;
  organizer: string;
  department: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  speaker?: string;
  targetAudience: TargetAudience;
  isImportant?: boolean;
  isStarred?: boolean;
  capacity?: number;
  rsvpsCount?: number;
  isRSVPed?: boolean;
  hasReminder?: boolean;
  status: 'Upcoming' | 'Happening Now' | 'Completed';
  tags?: string[];
  bannerGradient?: string;
}

export interface NotificationItem {
  id: string;
  eventId?: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'reminder' | 'update' | 'new_event' | 'alert';
  isRead: boolean;
}

export interface FilterOptions {
  searchQuery: string;
  selectedCategory: string; // 'All' or specific EventCategory
  selectedDepartment: string; // 'All' or specific dept
  selectedAudience: string;
  onlyStarred: boolean;
  onlyImportant: boolean;
}
