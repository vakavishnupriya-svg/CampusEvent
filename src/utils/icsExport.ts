import { CollegeEvent } from '../types/event';

/**
 * Converts ISO date (YYYY-MM-DD) and time (HH:mm) strings into UTC format for iCalendar: YYYYMMDDTHHMMSSZ
 */
const formatICalDate = (dateStr: string, timeStr: string): string => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  
  // Construct UTC date
  const date = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));
  
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    '00Z'
  );
};

export const downloadEventICS = (event: CollegeEvent): void => {
  const dtStart = formatICalDate(event.startDate, event.startTime);
  const dtEnd = formatICalDate(event.endDate || event.startDate, event.endTime || event.startTime);
  const dtStamp = formatICalDate(new Date().toISOString().split('T')[0], '00:00');

  const cleanDescription = (event.description || '').replace(/\n/g, '\\n').replace(/,/g, '\\,');
  const cleanVenue = `${event.venue}${event.roomNo ? ` (${event.roomNo})` : ''}`.replace(/,/g, '\\,');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//College Event Internal Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:evt-${event.id}-${Date.now()}@college.edu`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${cleanDescription}`,
    `LOCATION:${cleanVenue}`,
    `ORGANIZER;CN=${event.organizer}:mailto:${event.contactEmail}`,
    `CATEGORIES:${event.category}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${event.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
