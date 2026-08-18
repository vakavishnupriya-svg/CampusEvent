// API Base URL
const API_BASE = '/api';

// Global Application State
let events = [];
let notifications = [];
let currentView = 'month'; // 'month', 'grid', 'week', 'admin'
let currentCalendarDate = new Date();
let userRole = 'admin';
let selectedCategory = 'All';
let onlyStarred = false;
let currentRegStep = 1;
let selectedRegEventId = null;

// Initial Setup
document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();
  startCountdownTimer();
  setupKeyboardShortcuts();
  loadData();
});

function initDarkMode() {
  const savedDark = localStorage.getItem('campus_event_dark') !== 'false';
  if (savedDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

function toggleDarkMode() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('campus_event_dark', String(isDark));
  showToast(isDark ? 'Dark Mode Activated 🌙' : 'Light Mode Activated ☀️', 'info');
}

function toggleRole() {
  userRole = userRole === 'admin' ? 'student' : 'admin';
  document.getElementById('role-btn').innerHTML = userRole === 'admin' ? '👑 Admin Mode' : '🎓 Student Mode';
  showToast(`Switched to ${userRole.toUpperCase()} mode`, 'success');
  renderCurrentView();
}

// Keyboard Shortcuts (Ctrl + K)
function setupKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      toggleCommandPalette();
    }
    if (e.key === 'Escape') {
      closeCommandPalette();
      closeDetailModal();
      closeFormModal();
      closeRegistrationModal();
    }
  });
}

// Command Palette (Ctrl + K)
function toggleCommandPalette() {
  const modal = document.getElementById('command-palette-modal');
  if (modal) {
    modal.classList.toggle('hidden');
    modal.classList.toggle('flex');
    if (!modal.classList.contains('hidden')) {
      document.getElementById('cmd-input')?.focus();
      handleCommandSearch();
    }
  }
}

function closeCommandPalette() {
  const modal = document.getElementById('command-palette-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleCommandSearch() {
  const q = document.getElementById('cmd-input')?.value.toLowerCase().trim() || '';
  const resultsContainer = document.getElementById('cmd-results');
  if (!resultsContainer) return;

  const defaultActions = [
    { label: '📅 Switch to Calendar View', action: () => { switchView('month'); closeCommandPalette(); } },
    { label: '🎴 Switch to Events Showcase', action: () => { switchView('grid'); closeCommandPalette(); } },
    { label: '📊 Switch to Weekly Timetable', action: () => { switchView('week'); closeCommandPalette(); } },
    { label: '🛡️ Switch to SQLite Admin Panel', action: () => { switchView('admin'); closeCommandPalette(); } },
    { label: '➕ Quick Publish New Event', action: () => { openCreateModal(); closeCommandPalette(); } },
    { label: '📥 Export Database to CSV', action: () => { exportCSV(); closeCommandPalette(); } },
    { label: '🌙 Toggle Dark / Light Mode', action: () => { toggleDarkMode(); closeCommandPalette(); } }
  ];

  let html = '';

  if (!q) {
    html = defaultActions.map((a, i) => `
      <div onclick="executeCmd(${i})" class="p-3 rounded-2xl bg-slate-50 dark:bg-[#0B1023] hover:bg-violet-600 hover:text-white cursor-pointer transition-colors flex items-center justify-between">
        <span>${a.label}</span>
        <span class="text-[10px] opacity-70">Action</span>
      </div>
    `).join('');
    window._cmdActions = defaultActions.map(a => a.action);
  } else {
    const matchedEvents = events.filter(e => e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q));
    window._cmdActions = [];

    matchedEvents.forEach((evt, idx) => {
      window._cmdActions.push(() => { openDetailModal(evt.id); closeCommandPalette(); });
      html += `
        <div onclick="executeCmd(${idx})" class="p-3 rounded-2xl bg-slate-50 dark:bg-[#0B1023] hover:bg-violet-600 hover:text-white cursor-pointer transition-colors flex items-center justify-between">
          <span class="font-bold">📍 ${evt.title} (${evt.category})</span>
          <span class="text-[10px] opacity-70">${evt.startDate}</span>
        </div>
      `;
    });

    if (matchedEvents.length === 0) {
      html = `<p class="text-slate-400 py-4 text-center">No matching commands or events found.</p>`;
    }
  }

  resultsContainer.innerHTML = html;
}

function executeCmd(index) {
  if (window._cmdActions && window._cmdActions[index]) {
    window._cmdActions[index]();
  }
}

// Live Flip Countdown Ticker
function startCountdownTimer() {
  let targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 2);
  targetDate.setHours(targetDate.getHours() + 5);

  setInterval(() => {
    const now = new Date();
    const diff = targetDate.getTime() - now.getTime();
    if (diff <= 0) return;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    const dEl = document.getElementById('timer-days');
    const hEl = document.getElementById('timer-hours');
    const mEl = document.getElementById('timer-mins');
    const sEl = document.getElementById('timer-secs');

    if (dEl) dEl.innerText = String(days).padStart(2, '0');
    if (hEl) hEl.innerText = String(hours).padStart(2, '0');
    if (mEl) mEl.innerText = String(mins).padStart(2, '0');
    if (sEl) sEl.innerText = String(secs).padStart(2, '0');
  }, 1000);
}

// Fetch Data from Python Backend
async function loadData() {
  try {
    const [eventsRes, notifsRes] = await Promise.all([
      fetch(`${API_BASE}/events`),
      fetch(`${API_BASE}/notifications`)
    ]);

    if (eventsRes.ok) events = await eventsRes.json();
    if (notifsRes.ok) notifications = await notifsRes.json();

    updateStats();
    updateNotificationBadge();
    renderCurrentView();
  } catch (err) {
    console.error('Failed to load data from Python FastAPI backend:', err);
    showToast('Offline Mode: Python backend not connected', 'error');
  }
}

function updateStats() {
  document.getElementById('stat-total').innerText = events.length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todayCount = events.filter(e => e.startDate === todayStr).length;
  document.getElementById('stat-today').innerText = todayCount;

  const starredCount = events.filter(e => e.isStarred).length;
  document.getElementById('stat-starred').innerText = starredCount;

  const rsvpedCount = events.filter(e => e.isRSVPed).length;
  document.getElementById('stat-rsvped').innerText = rsvpedCount;
}

function updateNotificationBadge() {
  const unread = notifications.filter(n => !n.isRead).length;
  const badge = document.getElementById('notif-badge');
  if (badge) {
    if (unread > 0) {
      badge.innerText = unread;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
  document.getElementById('notif-count-text').innerText = `(${unread} unread)`;
  renderNotificationList();
}

// Toast Notifications System
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const bgClass = type === 'success' ? 'bg-emerald-600 text-white' : type === 'error' ? 'bg-rose-600 text-white' : 'bg-[#6C4DFF] text-white';
  
  toast.className = `toast-msg px-4 py-3 rounded-2xl ${bgClass} font-extrabold text-xs shadow-2xl flex items-center gap-2 pointer-events-auto border border-white/20`;
  toast.innerHTML = `<span>⚡</span> <span>${message}</span>`;

  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// Calendar Month Controls
function prevMonth() {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
  renderCurrentView();
}

function nextMonth() {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
  renderCurrentView();
}

function goToToday() {
  currentCalendarDate = new Date();
  renderCurrentView();
}

// View Switching
function switchView(viewName) {
  currentView = viewName;
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
    btn.classList.add('text-slate-600', 'dark:text-slate-300');
  });

  const activeBtn = document.getElementById(`view-${viewName}`);
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.classList.remove('text-slate-600', 'dark:text-slate-300');
  }

  renderCurrentView();
}

function setCategoryFilter(cat) {
  selectedCategory = cat;
  document.querySelectorAll('.category-pill').forEach(btn => {
    btn.classList.remove('active');
  });

  const clickedBtn = event?.target;
  if (clickedBtn) clickedBtn.classList.add('active');

  renderCurrentView();
}

function handleSearch() {
  renderCurrentView();
}

function toggleStarredOnly() {
  onlyStarred = !onlyStarred;
  const btn = document.getElementById('btn-starred-filter');
  if (onlyStarred) {
    btn.classList.add('bg-amber-100', 'text-amber-800', 'border-amber-300', 'dark:bg-amber-950/60', 'dark:text-amber-300');
  } else {
    btn.classList.remove('bg-amber-100', 'text-amber-800', 'border-amber-300', 'dark:bg-amber-950/60', 'dark:text-amber-300');
  }
  renderCurrentView();
}

function getFilteredEvents() {
  const q = document.getElementById('search-input')?.value.toLowerCase().trim() || '';
  const department = document.getElementById('filter-department')?.value || 'All';

  return events.filter(evt => {
    if (q) {
      const matchSearch = 
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q) ||
        evt.organizer.toLowerCase().includes(q) ||
        (evt.speaker && evt.speaker.toLowerCase().includes(q));
      if (!matchSearch) return false;
    }

    if (selectedCategory !== 'All' && evt.category !== selectedCategory) return false;
    if (department !== 'All' && evt.department !== department) return false;
    if (onlyStarred && !evt.isStarred) return false;

    return true;
  });
}

function renderCurrentView() {
  const container = document.getElementById('view-container');
  const filtered = getFilteredEvents();

  if (currentView === 'month') {
    renderMonthView(container, filtered);
  } else if (currentView === 'grid') {
    renderGridView(container, filtered);
  } else if (currentView === 'week') {
    renderWeekView(container, filtered);
  } else if (currentView === 'admin') {
    renderAdminView(container, filtered);
  }
}

// 📅 1. FULL INTERACTIVE 7-COLUMN GOOGLE CALENDAR-STYLE MONTH VIEW
function renderMonthView(container, filteredList) {
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const todayStr = new Date().toISOString().split('T')[0];

  let html = `
    <div class="bg-white dark:bg-[#131936] rounded-[32px] p-6 sm:p-8 border border-slate-200/80 dark:border-brand-borderDark shadow-sm space-y-6">
      
      <!-- Calendar Controls Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-brand-borderDark pb-6">
        <div class="flex items-center gap-3">
          <h2 class="font-display font-black text-2xl sm:text-3xl text-slate-900 dark:text-white">
            ${monthNames[month]} <span class="text-brand-primary dark:text-[#00D4FF]">${year}</span>
          </h2>
          <span class="px-3.5 py-1 bg-violet-100 dark:bg-violet-950/80 text-brand-primary dark:text-violet-300 font-black text-xs rounded-full">
            ${filteredList.length} Events Scheduled
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button onclick="prevMonth()" class="p-3 rounded-2xl border border-slate-200 dark:border-brand-borderDark bg-slate-50 dark:bg-[#0B1023] text-slate-700 dark:text-slate-200 hover:bg-slate-100 font-black text-xs transition-all">
            ◀ Prev
          </button>
          <button onclick="goToToday()" class="px-5 py-3 rounded-2xl border border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/80 text-brand-primary dark:text-violet-300 font-black text-xs hover:bg-violet-100 transition-all">
            Today
          </button>
          <button onclick="nextMonth()" class="p-3 rounded-2xl border border-slate-200 dark:border-brand-borderDark bg-slate-50 dark:bg-[#0B1023] text-slate-700 dark:text-slate-200 hover:bg-slate-100 font-black text-xs transition-all">
            Next ▶
          </button>
        </div>
      </div>

      <!-- 7 Days Week Header -->
      <div class="grid grid-cols-7 gap-2 text-center text-xs font-black text-slate-400 uppercase tracking-widest">
        ${dayNames.map(d => `<div class="py-2.5 bg-slate-100/70 dark:bg-[#0B1023]/60 rounded-xl">${d}</div>`).join('')}
      </div>

      <!-- Calendar Date Grid -->
      <div class="grid grid-cols-7 gap-2">
  `;

  // Previous month padding cells
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevDayNum = prevMonthTotalDays - i;
    html += `
      <div class="min-h-[120px] p-2.5 rounded-2xl bg-slate-50/40 dark:bg-[#0B1023]/30 border border-slate-100 dark:border-brand-borderDark/40 opacity-30 select-none">
        <span class="text-xs font-extrabold text-slate-400">${prevDayNum}</span>
      </div>
    `;
  }

  // Active current month cells
  for (let d = 1; d <= totalDaysInMonth; d++) {
    const currentMonthNum = month + 1;
    const dateStr = `${year}-${String(currentMonthNum).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;

    const dayEvents = filteredList.filter(e => e.startDate === dateStr);

    html += `
      <div onclick="openCreateModal('${dateStr}')" class="min-h-[125px] p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
        isToday 
          ? 'bg-violet-50/90 dark:bg-violet-950/50 border-brand-primary dark:border-violet-600 shadow-md ring-2 ring-violet-400/30' 
          : 'bg-white dark:bg-[#0B1023]/60 border-slate-200/80 dark:border-brand-borderDark hover:border-brand-primary'
      }">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-black ${
            isToday 
              ? 'w-7 h-7 rounded-full bg-brand-primary text-white flex items-center justify-center shadow-md shadow-violet-600/40' 
              : 'text-slate-800 dark:text-slate-200'
          }">
            ${d}
          </span>

          <span class="text-[10px] font-black text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
            + Event
          </span>
        </div>

        <!-- Event Chips Pinned in Date Box -->
        <div class="space-y-1.5 overflow-y-auto max-h-[85px] scrollbar-none">
          ${dayEvents.map(evt => `
            <div onclick="event.stopPropagation(); openDetailModal('${evt.id}')" class="p-1.5 rounded-xl border text-[11px] font-black truncate transition-transform hover:scale-[1.03] badge-${evt.category}">
              <span class="truncate block">📍 ${evt.startTime} ${evt.title}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Next month padding cells
  const totalCells = firstDayIndex + totalDaysInMonth;
  const remainingCells = (7 - (totalCells % 7)) % 7;

  for (let n = 1; n <= remainingCells; n++) {
    html += `
      <div class="min-h-[120px] p-2.5 rounded-2xl bg-slate-50/40 dark:bg-[#0B1023]/30 border border-slate-100 dark:border-brand-borderDark/40 opacity-30 select-none">
        <span class="text-xs font-extrabold text-slate-400">${n}</span>
      </div>
    `;
  }

  html += `</div></div>`;
  container.innerHTML = html;
}

// 🎴 2. Events Showcase Grid
function renderGridView(container, filteredList) {
  let html = `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="font-display font-black text-2xl text-slate-900 dark:text-white flex items-center gap-2">
          🎴 Events Showcase Grid
        </h2>
        <span class="text-xs font-black px-3.5 py-1.5 bg-slate-200/80 dark:bg-[#131936] rounded-full text-slate-700 dark:text-slate-300">
          Showing ${filteredList.length} of ${events.length} Events
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  `;

  if (filteredList.length === 0) {
    html += `
      <div class="col-span-full py-20 bg-white dark:bg-[#131936] rounded-[32px] border border-slate-200 dark:border-brand-borderDark text-center text-slate-400">
        <p class="text-lg font-black">No campus events match your search criteria.</p>
        <p class="text-xs font-semibold mt-1">Try clearing filters or click "+ Quick Create" to publish an event.</p>
      </div>
    `;
  } else {
    filteredList.forEach(evt => {
      const cap = evt.capacity || 100;
      const rsvps = evt.rsvpsCount || 0;
      const pct = Math.min(100, Math.round((rsvps / cap) * 100));

      html += `
        <div onclick="openDetailModal('${evt.id}')" class="event-card bg-white dark:bg-[#131936] rounded-[28px] p-6 border border-slate-200/80 dark:border-brand-borderDark shadow-sm cursor-pointer flex flex-col justify-between relative overflow-hidden group">
          
          <div class="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${evt.bannerGradient || 'from-[#6C4DFF] to-[#00D4FF]'}"></div>

          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="px-3 py-1 text-[11px] font-black rounded-xl uppercase tracking-wider badge-${evt.category}">
                ${evt.category}
              </span>
              
              <div class="flex items-center gap-2">
                <button onclick="event.stopPropagation(); toggleStar('${evt.id}')" class="text-lg hover:scale-125 transition-transform" title="Bookmark event">
                  ${evt.isStarred ? '⭐' : '☆'}
                </button>
                <span class="text-xs font-extrabold text-slate-500 dark:text-slate-400">${evt.startDate}</span>
              </div>
            </div>

            <h3 class="font-display font-extrabold text-lg text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-brand-primary transition-colors">
              ${evt.title}
            </h3>

            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-5 line-clamp-2 font-medium">
              ${evt.description}
            </p>

            <div class="space-y-1.5 mb-5">
              <div class="flex items-center justify-between text-[11px] font-bold">
                <span class="text-slate-500 dark:text-slate-400">Seats Reserved</span>
                <span class="text-brand-primary dark:text-[#00D4FF] font-black">${rsvps} / ${cap} (${pct}%)</span>
              </div>
              <div class="w-full h-2 bg-slate-100 dark:bg-[#0B1023] rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-[#6C4DFF] to-[#00D4FF] progress-bar-fill rounded-full" style="width: ${pct}%"></div>
              </div>
            </div>
          </div>

          <div class="border-t border-slate-100 dark:border-brand-borderDark/80 pt-4 flex items-center justify-between">
            <div class="text-xs font-bold text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
              📍 ${evt.venue}
            </div>

            <button onclick="event.stopPropagation(); openRegistrationModal('${evt.id}')" class="px-4 py-2.5 text-xs font-black rounded-xl transition-all border shadow-md ${
              evt.isRSVPed 
                ? 'bg-emerald-500 text-white border-emerald-600 shadow-emerald-500/20' 
                : 'bg-gradient-to-r from-[#6C4DFF] to-[#8B5CF6] text-white border-transparent shadow-violet-600/30 hover:scale-105'
            }">
              ${evt.isRSVPed ? '✓ Ticket Issued' : '🎟️ Reserve Pass'}
            </button>
          </div>

        </div>
      `;
    });
  }

  html += `</div></div>`;
  container.innerHTML = html;
}

// 📊 3. Timetable Week Schedule View
function renderWeekView(container, filteredList) {
  let html = `
    <div class="bg-white dark:bg-[#131936] rounded-[32px] p-6 sm:p-8 border border-slate-200/80 dark:border-brand-borderDark shadow-sm space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="font-display font-black text-2xl text-slate-900 dark:text-white">📊 Weekly Timetable Breakdown</h2>
        <span class="text-xs font-black px-3.5 py-1.5 bg-violet-100 dark:bg-violet-950/80 text-brand-primary dark:text-violet-300 rounded-full">
          Live Current Time Schedule
        </span>
      </div>

      <div class="space-y-4">
  `;

  if (filteredList.length === 0) {
    html += `<p class="text-center text-slate-400 py-10 text-xs font-extrabold">No events for weekly schedule.</p>`;
  } else {
    filteredList.forEach(evt => {
      html += `
        <div onclick="openDetailModal('${evt.id}')" class="event-card p-5 rounded-3xl bg-slate-50 dark:bg-[#0B1023]/60 border border-slate-200 dark:border-brand-borderDark flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6C4DFF] to-[#8B5CF6] text-white flex flex-col items-center justify-center font-bold shadow-lg">
              <span class="text-[10px] opacity-80 uppercase">${evt.startTime}</span>
              <span class="text-base font-black">${evt.startDate.split('-')[2]}</span>
            </div>
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="px-2.5 py-0.5 text-[10px] font-black rounded uppercase badge-${evt.category}">${evt.category}</span>
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${evt.department}</span>
              </div>
              <h4 class="font-extrabold text-base text-slate-900 dark:text-white">${evt.title}</h4>
              <p class="text-xs text-slate-500 dark:text-slate-400 font-semibold">📍 ${evt.venue} • 👤 ${evt.organizer}</p>
            </div>
          </div>

          <button onclick="event.stopPropagation(); openRegistrationModal('${evt.id}')" class="px-5 py-2.5 text-xs font-black rounded-xl border border-slate-200 dark:border-brand-borderDark ${
            evt.isRSVPed ? 'bg-emerald-500 text-white' : 'bg-brand-primary text-white'
          }">
            ${evt.isRSVPed ? '✓ Registered' : '🎟️ Register'} (${evt.rsvpsCount || 0})
          </button>
        </div>
      `;
    });
  }

  html += `</div></div>`;
  container.innerHTML = html;
}

// 🛡️ 4. SQLite Admin Management Dashboard
function renderAdminView(container, filteredList) {
  let html = `
    <div class="bg-white dark:bg-[#131936] rounded-[32px] p-6 sm:p-8 border border-slate-200/80 dark:border-brand-borderDark shadow-sm overflow-hidden space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="font-display font-black text-2xl text-slate-900 dark:text-white">🛡️ SQLite Database Administration</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 font-semibold">Direct SQL operations on \`events.db\` database table.</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="exportCSV()" class="px-4 py-2.5 bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow-md">
            📥 Export CSV
          </button>
          <button onclick="openCreateModal()" class="px-5 py-2.5 bg-brand-primary text-white font-black text-xs rounded-xl shadow-lg">
            + Add New Event Row
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead class="bg-slate-100 dark:bg-[#0B1023] text-slate-900 dark:text-white font-black uppercase text-[10px] tracking-widest">
            <tr>
              <th class="p-4">Title</th>
              <th class="p-4">Category</th>
              <th class="p-4">Department</th>
              <th class="p-4">Date</th>
              <th class="p-4">Venue</th>
              <th class="p-4">RSVPs</th>
              <th class="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-brand-borderDark">
  `;

  filteredList.forEach(evt => {
    html += `
      <tr class="hover:bg-slate-50 dark:hover:bg-[#0B1023]/50 transition-colors">
        <td class="p-4 font-extrabold text-slate-900 dark:text-white max-w-[220px] truncate">${evt.title}</td>
        <td class="p-4"><span class="px-2.5 py-0.5 font-black text-[10px] rounded uppercase badge-${evt.category}">${evt.category}</span></td>
        <td class="p-4 font-semibold text-slate-500">${evt.department}</td>
        <td class="p-4 font-semibold">${evt.startDate}</td>
        <td class="p-4 font-semibold">${evt.venue}</td>
        <td class="p-4 font-black text-brand-primary dark:text-[#00D4FF]">${evt.rsvpsCount || 0}</td>
        <td class="p-4 text-right space-x-2">
          <button onclick="openEditModal('${evt.id}')" class="px-3.5 py-1.5 text-[11px] font-black bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 rounded-xl border border-indigo-200 dark:border-indigo-800">Edit</button>
          <button onclick="deleteEvent('${evt.id}')" class="px-3.5 py-1.5 text-[11px] font-black bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 rounded-xl border border-rose-200 dark:border-rose-800">Delete</button>
        </td>
      </tr>
    `;
  });

  html += `
          </tbody>
        </table>
      </div>
    </div>
  `;
  container.innerHTML = html;
}

// Export Database to CSV
function exportCSV() {
  window.location.href = `${API_BASE}/export/csv`;
  showToast('Downloading SQLite Events CSV File... 📥', 'success');
}

// Multi-Step Registration Wizard Handlers
function openRegistrationModal(eventId) {
  const evt = events.find(e => e.id === eventId);
  if (!evt) return;

  selectedRegEventId = eventId;
  currentRegStep = 1;

  document.getElementById('reg-event-id').value = eventId;
  document.getElementById('confirm-event-title').innerText = evt.title;
  document.getElementById('confirm-event-date').innerText = `🗓️ ${evt.startDate} (${evt.startTime}) at 📍 ${evt.venue}`;

  updateRegistrationStepUI();

  const modal = document.getElementById('registration-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeRegistrationModal() {
  const modal = document.getElementById('registration-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function updateRegistrationStepUI() {
  document.getElementById('step-content-1').classList.toggle('hidden', currentRegStep !== 1);
  document.getElementById('step-content-2').classList.toggle('hidden', currentRegStep !== 2);
  document.getElementById('step-content-3').classList.toggle('hidden', currentRegStep !== 3);

  document.getElementById('btn-reg-back').classList.toggle('hidden', currentRegStep === 1);
  const nextBtn = document.getElementById('btn-reg-next');

  if (currentRegStep === 1) {
    nextBtn.innerText = 'Next: Confirm Pass ▶';
  } else if (currentRegStep === 2) {
    nextBtn.innerText = 'Confirm & Generate Ticket 🎟️';
  } else if (currentRegStep === 3) {
    nextBtn.innerText = 'Close Wizard ✓';
  }
}

function regStepNext() {
  if (currentRegStep === 1) {
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    if (!name || !email) {
      showToast('Please enter your full name and student email', 'error');
      return;
    }
    currentRegStep = 2;
    updateRegistrationStepUI();
  } else if (currentRegStep === 2) {
    // Generate QR Code
    currentRegStep = 3;
    updateRegistrationStepUI();
    
    if (selectedRegEventId) {
      toggleRSVP(selectedRegEventId);
    }

    const canvas = document.getElementById('qr-canvas');
    if (canvas && typeof QRCode === 'object') {
      QRCode.toCanvas(canvas, `PASS-${selectedRegEventId}-${Date.now()}`, { width: 160 });
    }

    if (typeof confetti === 'function') confetti({ particleCount: 100, spread: 80 });
    showToast('Ticket Pass Issued & Saved to Account! 🎉', 'success');
  } else if (currentRegStep === 3) {
    closeRegistrationModal();
  }
}

function regStepBack() {
  if (currentRegStep > 1) {
    currentRegStep--;
    updateRegistrationStepUI();
  }
}

function handleRegistrationSubmit(e) {
  e.preventDefault();
}

// API Mutations (CRUD)
async function toggleRSVP(eventId) {
  try {
    const res = await fetch(`${API_BASE}/events/${eventId}/rsvp`, { method: 'PATCH' });
    if (res.ok) {
      loadData();
    }
  } catch (err) {
    console.error('RSVP toggle failed:', err);
  }
}

async function toggleStar(eventId) {
  try {
    const res = await fetch(`${API_BASE}/events/${eventId}/star`, { method: 'PATCH' });
    if (res.ok) {
      showToast('Bookmark Status Updated ⭐', 'info');
      loadData();
    }
  } catch (err) {
    console.error('Star toggle failed:', err);
  }
}

async function deleteEvent(eventId) {
  if (!confirm('Are you sure you want to delete this event from SQLite DB?')) return;
  try {
    const res = await fetch(`${API_BASE}/events/${eventId}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Event deleted from database', 'error');
      loadData();
    }
  } catch (err) {
    console.error('Delete event failed:', err);
  }
}

async function resetDatabase() {
  if (!confirm('Reset SQLite database to initial seed events?')) return;
  try {
    const res = await fetch(`${API_BASE}/reset`, { method: 'POST' });
    if (res.ok) {
      showToast('Database reset to initial seed state', 'success');
      loadData();
    }
  } catch (err) {
    console.error('Database reset failed:', err);
  }
}

// Modals Setup
function openDetailModal(eventId) {
  const evt = events.find(e => e.id === eventId);
  if (!evt) return;

  const modalBody = document.getElementById('detail-modal-body');
  modalBody.innerHTML = `
    <div class="space-y-6 text-xs">
      <div class="flex items-center gap-2">
        <span class="px-3.5 py-1 font-black rounded-xl text-xs uppercase badge-${evt.category}">${evt.category}</span>
        <span class="px-3 py-1 font-extrabold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/80 dark:text-emerald-300 rounded-xl">${evt.status}</span>
      </div>

      <h2 class="font-display text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">${evt.title}</h2>
      
      <div class="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-[#0B1023] p-4 rounded-2xl border border-slate-200 dark:border-brand-borderDark">
        <div>
          <span class="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Date & Time</span>
          <span class="font-extrabold text-slate-900 dark:text-slate-100 text-xs">${evt.startDate} (${evt.startTime} - ${evt.endTime})</span>
        </div>
        <div>
          <span class="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Venue & Room</span>
          <span class="font-extrabold text-slate-900 dark:text-slate-100 text-xs">📍 ${evt.venue} ${evt.roomNo ? `(${evt.roomNo})` : ''}</span>
        </div>
      </div>

      <div>
        <span class="block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1">Agenda & Details</span>
        <p class="text-slate-700 dark:text-slate-300 leading-relaxed text-xs font-medium">${evt.description}</p>
      </div>

      <div class="grid grid-cols-2 gap-4 pt-2">
        <div>
          <span class="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Organizer / Speaker</span>
          <span class="font-extrabold text-slate-900 dark:text-slate-100">${evt.organizer} ${evt.speaker ? `(${evt.speaker})` : ''}</span>
        </div>
        <div>
          <span class="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Official Contact</span>
          <span class="font-extrabold text-slate-900 dark:text-slate-100">📧 ${evt.contactEmail}</span>
        </div>
      </div>

      <div class="border-t border-slate-200 dark:border-brand-borderDark pt-6 flex items-center justify-between">
        <button onclick="toggleStar('${evt.id}'); closeDetailModal();" class="px-5 py-3 rounded-2xl border border-slate-200 dark:border-brand-borderDark font-extrabold text-xs">
          ${evt.isStarred ? '⭐ Starred' : '☆ Bookmark Event'}
        </button>

        <button onclick="openRegistrationModal('${evt.id}'); closeDetailModal();" class="px-7 py-3 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#8B5CF6] text-white font-black text-xs shadow-xl shadow-violet-600/40 hover:scale-105 transition-all">
          🎟️ Reserve Pass (${evt.rsvpsCount || 0} Registered)
        </button>
      </div>
    </div>
  `;

  document.getElementById('detail-modal').classList.remove('hidden');
  document.getElementById('detail-modal').classList.add('flex');
}

function closeDetailModal() {
  document.getElementById('detail-modal').classList.add('hidden');
  document.getElementById('detail-modal').classList.remove('flex');
}

function openCreateModal(defaultDateStr) {
  document.getElementById('form-modal-title').innerText = 'Publish New College Event';
  document.getElementById('form-id').value = '';
  document.getElementById('input-title').value = '';
  document.getElementById('input-category').value = 'Seminar';
  document.getElementById('input-department').value = 'Computer Science';
  document.getElementById('input-start-date').value = defaultDateStr || new Date().toISOString().split('T')[0];
  document.getElementById('input-start-time').value = '10:00';
  document.getElementById('input-venue').value = 'Main Auditorium';
  document.getElementById('input-room').value = 'Hall A1';
  document.getElementById('input-organizer').value = 'Dept of CS';
  document.getElementById('input-speaker').value = '';
  document.getElementById('input-description').value = '';

  document.getElementById('form-modal').classList.remove('hidden');
  document.getElementById('form-modal').classList.add('flex');
}

function openEditModal(eventId) {
  const evt = events.find(e => e.id === eventId);
  if (!evt) return;

  document.getElementById('form-modal-title').innerText = 'Edit SQLite Database Event Row';
  document.getElementById('form-id').value = evt.id;
  document.getElementById('input-title').value = evt.title;
  document.getElementById('input-category').value = evt.category;
  document.getElementById('input-department').value = evt.department;
  document.getElementById('input-start-date').value = evt.startDate;
  document.getElementById('input-start-time').value = evt.startTime;
  document.getElementById('input-venue').value = evt.venue;
  document.getElementById('input-room').value = evt.roomNo || '';
  document.getElementById('input-organizer').value = evt.organizer;
  document.getElementById('input-speaker').value = evt.speaker || '';
  document.getElementById('input-description').value = evt.description;

  document.getElementById('form-modal').classList.remove('hidden');
  document.getElementById('form-modal').classList.add('flex');
}

function closeFormModal() {
  document.getElementById('form-modal').classList.add('hidden');
  document.getElementById('form-modal').classList.remove('flex');
}

async function handleFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('form-id').value;
  const title = document.getElementById('input-title').value;
  const category = document.getElementById('input-category').value;
  const department = document.getElementById('input-department').value;
  const startDate = document.getElementById('input-start-date').value;
  const startTime = document.getElementById('input-start-time').value;
  const venue = document.getElementById('input-venue').value;
  const roomNo = document.getElementById('input-room').value;
  const organizer = document.getElementById('input-organizer').value;
  const speaker = document.getElementById('input-speaker').value;
  const description = document.getElementById('input-description').value;

  const payload = {
    title,
    category,
    startDate,
    startTime,
    endDate: startDate,
    endTime: '13:00',
    venue,
    roomNo,
    organizer,
    department,
    description,
    contactEmail: 'events@university.edu',
    contactPhone: '+1 555-0199',
    speaker,
    targetAudience: 'All',
    capacity: 200,
    rsvpsCount: 0,
    status: 'Upcoming'
  };

  try {
    let res;
    if (id) {
      payload.id = id;
      res = await fetch(`${API_BASE}/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      res = await fetch(`${API_BASE}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    if (res.ok) {
      if (typeof confetti === 'function') confetti({ particleCount: 80, spread: 80 });
      showToast('Event saved to SQLite database successfully!', 'success');
      closeFormModal();
      loadData();
    }
  } catch (err) {
    console.error('Failed to save event:', err);
  }
}

// Drawer Controls
function toggleNotificationDrawer() {
  const drawer = document.getElementById('notif-drawer');
  if (drawer) drawer.classList.toggle('translate-x-full');
}

function renderNotificationList() {
  const listContainer = document.getElementById('notif-list');
  if (!listContainer) return;

  if (notifications.length === 0) {
    listContainer.innerHTML = `<p class="text-xs text-slate-400 py-6 text-center font-bold">No notifications available.</p>`;
    return;
  }

  listContainer.innerHTML = notifications.map(n => `
    <div onclick="markNotifRead('${n.id}')" class="p-4 rounded-2xl border ${
      n.isRead 
        ? 'bg-slate-50 dark:bg-[#0B1023]/50 border-slate-200 dark:border-brand-borderDark text-slate-500' 
        : 'bg-violet-50/90 dark:bg-violet-950/50 border-violet-200 dark:border-violet-800 text-slate-900 dark:text-white'
    } cursor-pointer text-xs space-y-1">
      <div class="flex items-center justify-between">
        <span class="font-extrabold text-xs">${n.title}</span>
        <span class="text-[10px] text-slate-400 font-bold">${n.timestamp}</span>
      </div>
      <p class="text-[11px] leading-relaxed font-medium">${n.message}</p>
    </div>
  `).join('');
}

async function markNotifRead(id) {
  try {
    await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PATCH' });
    loadData();
  } catch (e) {
    console.error('Mark read failed:', e);
  }
}

async function markAllNotifsRead() {
  try {
    await fetch(`${API_BASE}/notifications/read-all`, { method: 'PATCH' });
    loadData();
    showToast('All notifications marked as read', 'info');
  } catch (e) {
    console.error('Mark all read failed:', e);
  }
}
