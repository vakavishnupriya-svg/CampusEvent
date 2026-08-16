import React from 'react';
import { EventProvider, useEventContext } from './context/EventContext';
import Header from './components/Header';
import DashboardStats from './components/DashboardStats';
import CalendarHeader from './components/CalendarHeader';
import CalendarMonthView from './components/CalendarMonthView';
import CalendarWeekView from './components/CalendarWeekView';
import CalendarDayView from './components/CalendarDayView';
import TodaysEventsSection from './components/TodaysEventsSection';
import UpcomingEventsSection from './components/UpcomingEventsSection';
import EventModal from './components/EventModal';
import EventFormModal from './components/EventFormModal';
import AdminPanel from './components/AdminPanel';
import { GraduationCap } from 'lucide-react';

const MainContent: React.FC = () => {
  const { selectedView } = useEventContext();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] flex flex-col justify-between transition-colors duration-300">
      
      {/* Header Navigation */}
      <Header />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 flex-1 w-full">
        
        {/* Welcome Dashboard & Metrics */}
        <DashboardStats />

        {/* Highlighted Today & Upcoming Sections */}
        <div className="space-y-6">
          <TodaysEventsSection />
          <UpcomingEventsSection />
        </div>

        {/* Main Calendar Section / Admin View */}
        <div className="space-y-6">
          <CalendarHeader />

          {selectedView === 'month' && <CalendarMonthView />}
          {selectedView === 'week' && <CalendarWeekView />}
          {selectedView === 'day' && <CalendarDayView />}
          {selectedView === 'admin' && <AdminPanel />}
        </div>

      </main>

      {/* Modals */}
      <EventModal />
      <EventFormModal />

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700/50 py-6 mt-12 text-slate-500 dark:text-slate-400 text-xs font-medium transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-violet-600" />
            <span className="font-bold text-slate-800 dark:text-slate-200">CampusEvent Hub</span>
            <span className="dark:text-slate-400">— Internal College Event & Academic Calendar Portal</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400 dark:text-slate-500">
            <span>Built for Students, Faculty & Event Coordinators</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export const App: React.FC = () => {
  return (
    <EventProvider>
      <MainContent />
    </EventProvider>
  );
};

export default App;
