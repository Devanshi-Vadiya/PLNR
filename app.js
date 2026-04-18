/* ============================================================
   PLANR — app.js  (Vanilla JS, zero dependencies)
   Pages: Home | Calendar | Tasks | Preferences
   ============================================================ */

// ─── STORAGE KEYS ────────────────────────────────────────────
const STORAGE_KEY   = 'planr_events_v3';
const PREFS_KEY     = 'planr_prefs_v1';

// ─── DEFAULT PREFERENCES ─────────────────────────────────────
const DEFAULT_PREFS = {
  name: 'Devanshi Vadiya',
  email: 'devanshi@example.com',
  sidebarColor: '#A8D5B5',
  startDay: 0,
  reminders: true,
  digest: false,
  overdue: true,
};

// ─── STATE ───────────────────────────────────────────────────
let state = {
  currentDate: new Date(),
  today:       new Date(),
  calView:     'month',       // 'month' | 'week' | 'day'
  page:        'calendar',    // 'home' | 'calendar' | 'tasks' | 'preferences'
  selectedDate: null,
  selectedEventId: null,
  taskFilter:  'all',
  events:      loadEvents(),
  prefs:       loadPrefs(),
};

// ─── SEED DATA ───────────────────────────────────────────────
function seedEvents() {
  const td = new Date(), y = td.getFullYear(), m = td.getMonth(), d = td.getDate();
  return [
    { id: uid(), title: 'Team Standup',         date: fmt(new Date(y,m,d)),    time:'09:30', desc:'Daily sync — cover blockers and progress.',        color:'#F5C518', category:'Work'       },
    { id: uid(), title: 'Design Review',         date: fmt(new Date(y,m,d)),    time:'14:00', desc:'Review Q2 dashboard redesign mockups.',            color:'#A8D5B5', category:'Meeting'    },
    { id: uid(), title: 'Gym Session',           date: fmt(new Date(y,m,d+1)),  time:'07:00', desc:'Morning workout — leg day.',                       color:'#A8D8EA', category:'Personal'   },
    { id: uid(), title: 'Product Launch 🚀',     date: fmt(new Date(y,m,d+2)),  time:'10:00', desc:'Official launch of the new analytics module.',     color:'#F4A58A', category:'Urgent'     },
    { id: uid(), title: 'Client Call — Acme',    date: fmt(new Date(y,m,d+3)),  time:'11:00', desc:'Quarterly review call with Acme Corp.',            color:'#C9B8E8', category:'Meeting'    },
    { id: uid(), title: 'Sprint Planning',       date: fmt(new Date(y,m,d+5)),  time:'09:00', desc:'Plan Q2 sprint goals and ticket assignments.',     color:'#F5C518', category:'Work'       },
    { id: uid(), title: 'Doctor Appointment',    date: fmt(new Date(y,m,d+6)),  time:'15:30', desc:"Annual check-up at Dr. Sharma's clinic.",          color:'#FFB347', category:'Reminder'   },
    { id: uid(), title: 'Book Club',             date: fmt(new Date(y,m,d+7)),  time:'19:00', desc:'Discuss chapters 5-7.',                            color:'#A8D5B5', category:'Personal'   },
    { id: uid(), title: 'Code Review',           date: fmt(new Date(y,m,d-1)),  time:'16:00', desc:'Review PRs for the auth module refactor.',         color:'#A8D8EA', category:'Work'       },
    { id: uid(), title: 'UI Handoff',            date: fmt(new Date(y,m,d+10)), time:'13:00', desc:'Hand off finalized Figma specs to dev team.',      color:'#C9B8E8', category:'Meeting'    },
    { id: uid(), title: 'Pay Bills',             date: fmt(new Date(y,m,d+4)),  time:'18:00', desc:'Electricity, internet, and rent due this week.',   color:'#F4A58A', category:'Urgent'     },
  ];
}

function loadEvents() {
  try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch(_){}
  const s = seedEvents(); saveEvents(s); return s;
}
function saveEvents(ev) { localStorage.setItem(STORAGE_KEY, JSON.stringify(ev)); }

function loadPrefs() {
  try { const r = localStorage.getItem(PREFS_KEY); if (r) return { ...DEFAULT_PREFS, ...JSON.parse(r) }; } catch(_) {}
  return { ...DEFAULT_PREFS };
}
function savePrefs(p) { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); }

// ─── UTILS ───────────────────────────────────────────────────
function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
function fmt(d)  { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function parseD(s){ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); }
function isToday(d){ const t=state.today; return d.getFullYear()===t.getFullYear()&&d.getMonth()===t.getMonth()&&d.getDate()===t.getDate(); }
function sameDay(a,b){ return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); }
function monthName(d){ return d.toLocaleDateString('en-US',{month:'long',year:'numeric'}); }
function longDate(d){ return d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}); }
function shortDate(d){ return d.toLocaleDateString('en-US',{month:'short',day:'numeric'}); }
function shortTime(s){ if(!s)return''; const[h,m]=s.split(':').map(Number); return `${h%12||12}:${String(m).padStart(2,'0')} ${h>=12?'pm':'am'}`; }
function greet(){ const h=new Date().getHours(); return h<12?'Good morning,':h<17?'Good afternoon,':'Good evening,'; }
function initials(name){ return name.trim().split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2); }
function lighten(hex,a=.18){ const n=parseInt(hex.slice(1),16); return `rgb(${Math.min(255,(n>>16)+Math.round(255*a))},${Math.min(255,((n>>8)&0xff)+Math.round(255*a))},${Math.min(255,(n&0xff)+Math.round(255*a))})`;  }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function eventsOn(dateStr){ return state.events.filter(e=>e.date===dateStr); }
const $=id=>document.getElementById(id);

// ─── APPLY PREFS ─────────────────────────────────────────────
function applyPrefs() {
  const p = state.prefs;
  // Sidebar gradient
  $('sidebar').style.background = `linear-gradient(180deg, ${lighten(p.sidebarColor,.12)} 0%, ${p.sidebarColor} 60%, ${lighten(p.sidebarColor,-.08)} 100%)`;
  // Avatar / name
  const ini = initials(p.name || 'DV');
  $('avatarInitials').textContent     = ini;
  $('homeUsername').textContent       = (p.name || 'DV') + ' 👋';
  $('prefAvatar').textContent         = ini;
  $('profileDropAvatar').textContent  = ini;
  $('profileDropName').textContent    = p.name || 'DV';
  $('profileDropEmail').textContent   = p.email || '';
  // Greeting
  $('homeGreeting').textContent = greet();
  // Prefs form
  $('prefName').value    = p.name;
  $('prefEmail').value   = p.email;
  $('toggleReminders').checked = p.reminders;
  $('toggleDigest').checked    = p.digest;
  $('toggleOverdue').checked   = p.overdue;
  // Accent swatches
  document.querySelectorAll('.accent-swatch').forEach(s=>{
    s.classList.toggle('active', s.dataset.color === p.sidebarColor);
  });
  // Data info
  $('prefDataInfo').textContent = `${state.events.length} events stored in localStorage.`;
}

// ─── DROPDOWN HELPERS ────────────────────────────────────────
let openDropdownId = null;

function openDropdown(dropId, triggerEl) {
  if (openDropdownId === dropId) { closeAllDropdowns(); return; }
  closeAllDropdowns();
  $(dropId).classList.add('open');
  if (triggerEl) triggerEl.setAttribute('aria-expanded','true');
  if (triggerEl) triggerEl.classList.add('open');
  $('dropdownBackdrop').classList.add('active');
  openDropdownId = dropId;
}

function closeAllDropdowns() {
  ['notifDropdown','profileDropdown'].forEach(id => {
    $(id).classList.remove('open');
  });
  $('userAvatar').setAttribute('aria-expanded','false');
  $('userAvatar').classList.remove('open');
  $('notifBtn').setAttribute('aria-expanded','false');
  $('dropdownBackdrop').classList.remove('active');
  openDropdownId = null;
}

$('dropdownBackdrop').addEventListener('click', closeAllDropdowns);

// ─── NOTIFICATION BELL ───────────────────────────────────────
function buildNotifications() {
  const todayStr = fmt(state.today);
  // Show: today's events + next 3 upcoming (not today)
  const todayEvs    = eventsOn(todayStr);
  const upcomingEvs = [...state.events]
    .filter(e => e.date > todayStr)
    .sort((a,b)=>(a.date+a.time)<(b.date+b.time)?-1:1)
    .slice(0,4);

  const all = [
    ...todayEvs.map(e => ({ ...e, tag:'Today' })),
    ...upcomingEvs.map(e => ({ ...e, tag:'Upcoming' })),
  ];

  const list = $('notifList');
  list.innerHTML = '';

  if (!all.length) {
    list.innerHTML = `<div class="notif-empty"><div class="notif-empty-icon">🔔</div>No notifications right now</div>`;
    $('notifBadge').style.display = 'none';
    return;
  }

  $('notifBadge').textContent = all.length;
  $('notifBadge').style.display = '';

  all.forEach(ev => {
    const item = makeEl('div','notif-item');
    item.innerHTML = `
      <div class="notif-dot" style="background:${ev.color}"></div>
      <div class="notif-item-body">
        <div class="notif-item-title">${esc(ev.title)}</div>
        <div class="notif-item-meta">${longDate(parseD(ev.date))}${ev.time?' · '+shortTime(ev.time):' · All day'}</div>
      </div>
      <span class="notif-item-badge" style="background:${lighten(ev.color)}">${esc(ev.tag)}</span>`;
    item.addEventListener('click', () => { closeAllDropdowns(); openEventDetail(ev.id); });
    list.appendChild(item);
  });
}

$('notifBtn').addEventListener('click', e => {
  e.stopPropagation();
  buildNotifications();
  openDropdown('notifDropdown', $('notifBtn'));
});

$('clearNotifs').addEventListener('click', e => {
  e.stopPropagation();
  $('notifList').innerHTML = `<div class="notif-empty"><div class="notif-empty-icon">✅</div>All caught up!</div>`;
  $('notifBadge').style.display = 'none';
  closeAllDropdowns();
  showToast('Notifications cleared.', 'info');
});

// ─── PROFILE DROPDOWN ────────────────────────────────────────
$('userAvatar').addEventListener('click', e => {
  e.stopPropagation();
  openDropdown('profileDropdown', $('userAvatar'));
});
$('userAvatar').addEventListener('keydown', e => {
  if (e.key==='Enter'||e.key===' ') { e.preventDefault(); openDropdown('profileDropdown',$('userAvatar')); }
});

$('pdGoPrefs').addEventListener('click', () => { closeAllDropdowns(); navigateTo('preferences'); });
$('pdAddEvent').addEventListener('click', () => { closeAllDropdowns(); openAddModal(); });
$('pdLogout').addEventListener('click',  () => { closeAllDropdowns(); $('logoutOverlay').classList.add('active'); });

// ─── PAGE NAVIGATION ─────────────────────────────────────────
function navigateTo(page) {
  state.page = page;

  // Toggle page views
  document.querySelectorAll('.page-view').forEach(v => v.classList.remove('active'));
  const target = $(`page-${page}`);
  if (target) target.classList.add('active');

  // Toggle active nav
  document.querySelectorAll('.nav-item[data-page]').forEach(n => n.classList.remove('active'));
  const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (navItem) navItem.classList.add('active');

  // Render page-specific content
  if (page === 'calendar') renderCalendar();
  if (page === 'home')     renderHome();
  if (page === 'tasks')    renderTasks();
  if (page === 'preferences') applyPrefs();
}

// Wire sidebar nav
document.querySelectorAll('.nav-item[data-page]').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    navigateTo(item.dataset.page);
  });
});

// Home page card links
document.addEventListener('click', e => {
  const link = e.target.closest('[data-page]');
  if (link && !link.classList.contains('nav-item')) {
    e.preventDefault();
    navigateTo(link.dataset.page);
  }
});

// Sidebar + panel toggles
$('sidebarToggle').addEventListener('click', () => $('sidebar').classList.toggle('collapsed'));
$('panelCloseBtn').addEventListener('click', () => $('rightPanel').classList.toggle('collapsed'));

// Logout
$('nav-logout').addEventListener('click', e => { e.preventDefault(); $('logoutOverlay').classList.add('active'); });
$('logoutCancelBtn').addEventListener('click', () => $('logoutOverlay').classList.remove('active'));
$('logoutCloseBtn').addEventListener('click',  () => $('logoutOverlay').classList.remove('active'));
$('logoutConfirmBtn').addEventListener('click', () => { $('logoutOverlay').classList.remove('active'); showToast('Logged out (data is safe!)', 'info'); });
$('logoutOverlay').addEventListener('click', e => { if(e.target===$('logoutOverlay')) $('logoutOverlay').classList.remove('active'); });

// ─── HOME PAGE ───────────────────────────────────────────────
function renderHome() {
  applyPrefs();
  const todayStr  = fmt(state.today);
  const todayEvs  = eventsOn(todayStr);
  const total     = state.events.length;
  const thisWeekEvs = getThisWeekEvents();

  // Stats
  const statsRow = $('statsRow');
  statsRow.innerHTML = '';
  const stats = [
    { n: total,               label:'Total Events',      color:'#F5C518' },
    { n: todayEvs.length,     label:"Today's Events",    color:'#A8D5B5' },
    { n: thisWeekEvs.length,  label:'This Week',         color:'#A8D8EA' },
    { n: countUrgent(),       label:'Urgent',            color:'#F4A58A' },
  ];
  stats.forEach(s => {
    const card = document.createElement('div');
    card.className = 'stat-card';
    card.innerHTML = `
      <div class="stat-card-bar" style="background:${s.color}"></div>
      <div class="stat-card-number">${s.n}</div>
      <div class="stat-card-label">${s.label}</div>`;
    statsRow.appendChild(card);
  });

  // Today's events list
  $('todayEventCount').textContent = todayEvs.length;
  const tList = $('todayEventsList');
  tList.innerHTML = '';
  if (!todayEvs.length) {
    tList.innerHTML = '<div style="color:var(--text-muted);font-size:.82rem;padding:8px 0">No events today — enjoy your free time! ☀️</div>';
  } else {
    todayEvs.forEach(ev => {
      const row = document.createElement('div');
      row.className = 'home-event-row';
      row.innerHTML = `
        <div class="home-event-dot" style="background:${ev.color}"></div>
        <div class="home-event-title">${esc(ev.title)}</div>
        <div class="home-event-time">${shortTime(ev.time)}</div>`;
      row.addEventListener('click', () => openEventDetail(ev.id));
      tList.appendChild(row);
    });
  }

  // This week
  const wList = $('weekEventsList');
  wList.innerHTML = '';
  if (!thisWeekEvs.length) {
    wList.innerHTML = '<div style="color:var(--text-muted);font-size:.82rem;padding:8px 0">Nothing scheduled this week.</div>';
  } else {
    thisWeekEvs.slice(0, 6).forEach(ev => {
      const row = document.createElement('div');
      row.className = 'week-event-row';
      row.innerHTML = `
        <div class="home-event-dot" style="background:${ev.color}"></div>
        <div class="week-event-date">${shortDate(parseD(ev.date))}</div>
        <div class="home-event-title">${esc(ev.title)}</div>
        <div class="home-event-time">${shortTime(ev.time)}</div>`;
      row.addEventListener('click', () => openEventDetail(ev.id));
      wList.appendChild(row);
    });
  }

  // Category breakdown
  const catMap = {};
  state.events.forEach(e => { catMap[e.category] = (catMap[e.category]||0)+1; });
  const catColors = {'Work':'#F5C518','Personal':'#A8D5B5','Urgent':'#F4A58A','Meeting':'#C9B8E8','Low priority':'#A8D8EA','Reminder':'#FFB347'};
  const maxCat = Math.max(...Object.values(catMap), 1);
  const catEl = $('categoryBreakdown');
  catEl.innerHTML = '';
  if (!Object.keys(catMap).length) {
    catEl.innerHTML = '<div style="color:var(--text-muted);font-size:.82rem">No events yet.</div>';
  } else {
    Object.entries(catMap).sort((a,b)=>b[1]-a[1]).forEach(([cat, count]) => {
      const row = document.createElement('div');
      row.className = 'cat-row';
      const color = catColors[cat] || '#E8E2DA';
      row.innerHTML = `
        <div class="cat-label">${esc(cat)}</div>
        <div class="cat-bar-track"><div class="cat-bar-fill" style="background:${color};width:${Math.round(count/maxCat*100)}%"></div></div>
        <div class="cat-count">${count}</div>`;
      catEl.appendChild(row);
    });
  }
}

function getThisWeekEvents() {
  const t = new Date(state.today);
  const sun = new Date(t.setDate(t.getDate() - t.getDay()));
  const sat = new Date(sun.getTime() + 6*86400000);
  const sunStr = fmt(sun), satStr = fmt(sat);
  return state.events.filter(e => e.date >= sunStr && e.date <= satStr)
    .sort((a,b)=>(a.date+a.time)<(b.date+b.time)?-1:1);
}

function countUrgent() {
  return state.events.filter(e => e.category === 'Urgent').length;
}

// Quick action buttons on Home
$('homeAddBtn').addEventListener('click', ()=>openAddModal());
$('qa-addEvent').addEventListener('click',  ()=>openAddModal());
$('qa-calendar').addEventListener('click',  ()=>navigateTo('calendar'));
$('qa-tasks').addEventListener('click',     ()=>navigateTo('tasks'));
$('qa-clearDone').addEventListener('click', ()=>{
  const todayStr = fmt(state.today);
  const before = state.events.length;
  state.events = state.events.filter(e => e.date >= todayStr);
  saveEvents(state.events);
  renderHome();
  showToast(`Cleared ${before - state.events.length} past events.`, 'info');
});

// ─── CALENDAR PAGE ───────────────────────────────────────────
function renderCalendar() {
  $('calendarMonthView').classList.toggle('hidden', state.calView !== 'month');
  $('calendarWeekView').classList.toggle('hidden',  state.calView !== 'week');
  $('calendarDayView').classList.toggle('hidden',   state.calView !== 'day');

  if (state.calView === 'month') renderMonthView();
  else if (state.calView === 'week') renderWeekView();
  else renderDayView();

  renderPanel();
}

// Calendar nav
$('prevMonthBtn').addEventListener('click', () => {
  const cd = state.currentDate;
  if (state.calView==='month')      state.currentDate = new Date(cd.getFullYear(), cd.getMonth()-1, 1);
  else if (state.calView==='week')  state.currentDate = new Date(cd.getTime()-7*86400000);
  else                              state.currentDate = new Date(cd.getTime()-86400000);
  renderCalendar();
});
$('nextMonthBtn').addEventListener('click', () => {
  const cd = state.currentDate;
  if (state.calView==='month')      state.currentDate = new Date(cd.getFullYear(), cd.getMonth()+1, 1);
  else if (state.calView==='week')  state.currentDate = new Date(cd.getTime()+7*86400000);
  else                              state.currentDate = new Date(cd.getTime()+86400000);
  renderCalendar();
});

// Cal view toggle
document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    state.calView = btn.dataset.view;
    if (state.calView !== 'month') state.currentDate = state.selectedDate ? new Date(parseD(fmt(state.selectedDate))) : new Date(state.today);
    renderCalendar();
  });
});

$('addEventBtn').addEventListener('click', ()=>openAddModal());

// ── Month View ──────────────────────────────────────────────
function renderMonthView() {
  const cd = state.currentDate;
  const year = cd.getFullYear(), month = cd.getMonth();
  $('calendarMonthTitle').textContent = monthName(cd);
  $('miniCalTitle').textContent       = monthName(cd);

  const firstDay       = new Date(year, month, 1).getDay();
  const daysInMonth    = new Date(year, month+1, 0).getDate();
  const daysInPrevMon  = new Date(year, month, 0).getDate();
  const cells = [];

  for (let i=firstDay-1; i>=0; i--) cells.push({ date: new Date(year, month-1, daysInPrevMon-i), other:true });
  for (let d=1; d<=daysInMonth; d++) cells.push({ date: new Date(year, month, d), other:false });
  while (cells.length < 42) cells.push({ date: new Date(year, month+1, cells.length-firstDay-daysInMonth+1), other:true });

  const grid = $('calendarGrid');
  grid.innerHTML = '';
  cells.forEach(({ date, other }) => {
    const dateStr = fmt(date);
    const dayEvs  = eventsOn(dateStr);
    const cell = document.createElement('div');
    cell.className = 'day-cell' + (other?' other-month':'') + (isToday(date)?' today':'') + (state.selectedDate&&sameDay(date,state.selectedDate)?' selected':'');

    const numEl = document.createElement('div');
    numEl.className = 'day-number';
    numEl.textContent = date.getDate();
    cell.appendChild(numEl);

    dayEvs.slice(0,3).forEach(ev => {
      const chip = document.createElement('div');
      chip.className = 'event-chip';
      chip.style.background = lighten(ev.color);
      chip.style.borderLeft  = `3px solid ${ev.color}`;
      chip.textContent = ev.allDay ? '🌐 '+ev.title : (ev.time ? shortTime(ev.time)+' ':'')+ev.title;
      chip.title = ev.title;
      chip.addEventListener('click', e=>{ e.stopPropagation(); openEventDetail(ev.id); });
      cell.appendChild(chip);
    });
    if (dayEvs.length > 3) {
      const more = document.createElement('div');
      more.className = 'more-events';
      more.textContent = `+${dayEvs.length-3} more`;
      more.addEventListener('click', e=>{ e.stopPropagation(); state.selectedDate=date; state.currentDate=new Date(date); switchCalView('day'); });
      cell.appendChild(more);
    }

    cell.addEventListener('click', () => { state.selectedDate = date; renderCalendar(); });
    cell.addEventListener('dblclick', () => { state.selectedDate=date; openAddModal(dateStr); });
    grid.appendChild(cell);
  });

  // Mini cal
  const miniGrid = $('miniCalGrid');
  miniGrid.innerHTML = '';
  cells.forEach(({ date, other }) => {
    const dateStr = fmt(date);
    const d = document.createElement('div');
    d.className = 'mini-day' + (other?' other-month-mini':'') + (isToday(date)?' today-mini':'') + (state.selectedDate&&sameDay(date,state.selectedDate)?' selected-mini':'') + (eventsOn(dateStr).length?' has-event':'');
    d.textContent = date.getDate();
    d.addEventListener('click', () => { state.selectedDate=date; renderCalendar(); });
    miniGrid.appendChild(d);
  });
}

function switchCalView(v) {
  state.calView = v;
  document.querySelectorAll('.view-btn').forEach(b=>b.classList.remove('active'));
  document.querySelector(`[data-view="${v}"]`)?.classList.add('active');
  renderCalendar();
}

// ── Week View ──────────────────────────────────────────────
function renderWeekView() {
  const cd = state.currentDate;
  const dow    = cd.getDay();
  const sunday = new Date(cd.getTime() - dow*86400000);
  const days   = Array.from({length:7}, (_,i)=>new Date(sunday.getTime()+i*86400000));

  $('calendarMonthTitle').textContent = `${shortDate(days[0])} – ${days[6].toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`;

  const inner = $('weekViewInner');
  inner.innerHTML = '';
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const hours    = Array.from({length:24},(_,i)=>i);

  // Empty corner
  inner.appendChild(makeEl('div','week-day-col-header'));

  // Day headers
  days.forEach(day => {
    const h = makeEl('div','week-day-col-header');
    const nameEl = makeEl('div','week-day-name'); nameEl.textContent = dayNames[day.getDay()]; h.appendChild(nameEl);
    const numEl  = document.createElement('div'); numEl.className = 'week-day-num'+(isToday(day)?' today-num':''); numEl.textContent = day.getDate(); h.appendChild(numEl);
    inner.appendChild(h);
  });

  // Hours
  hours.forEach(h => {
    const lbl = makeEl('div','week-hour-label');
    if (h>0) { const ap=h>=12?'pm':'am'; lbl.textContent=`${h%12||12}${ap}`; }
    inner.appendChild(lbl);

    days.forEach(day => {
      const col  = makeEl('div','week-col');
      const slot = makeEl('div','week-hour-slot');
      eventsOn(fmt(day)).forEach(ev => {
        if(ev.time && parseInt(ev.time)===h){
          const bl = makeEl('div','week-event-block');
          bl.style.cssText=`background:${lighten(ev.color)};border-left:3px solid ${ev.color};top:2px;min-height:40px`;
          bl.textContent = ev.title;
          bl.addEventListener('click',e=>{e.stopPropagation();openEventDetail(ev.id);});
          slot.appendChild(bl);
        }
      });
      col.appendChild(slot);
      inner.appendChild(col);
    });
  });
}

// ── Day View ──────────────────────────────────────────────
function renderDayView() {
  const cd = state.currentDate;
  $('calendarMonthTitle').textContent = longDate(cd);

  const inner   = $('dayViewInner');
  inner.innerHTML = '';
  const dayStr  = fmt(cd);
  const dayEvs  = eventsOn(dayStr);
  const hours   = Array.from({length:24},(_,i)=>i);

  const hdr  = makeEl('div','day-view-header'); hdr.style.gridColumn='1/-1';
  const ttl  = makeEl('div','day-view-title');  ttl.textContent = cd.toLocaleDateString('en-US',{weekday:'long'});
  hdr.appendChild(ttl);
  inner.appendChild(hdr);

  hours.forEach(h => {
    const lbl = makeEl('div','day-time-label');
    if(h>0){ const ap=h>=12?'pm':'am'; lbl.textContent=`${h%12||12}:00 ${ap}`; }
    inner.appendChild(lbl);

    const col  = makeEl('div','day-hour-col');
    const slot = makeEl('div','day-hour-slot');
    dayEvs.forEach(ev => {
      if(ev.time && parseInt(ev.time)===h){
        const bl = makeEl('div','day-event-block');
        bl.style.cssText=`background:${lighten(ev.color)};border-left:4px solid ${ev.color};top:4px;min-height:42px`;
        bl.innerHTML=`<div style="font-size:.75rem;font-weight:700">${esc(ev.title)}</div><div style="font-size:.65rem;color:var(--text-muted);font-family:'JetBrains Mono',monospace">${shortTime(ev.time)} · ${esc(ev.category)}</div>`;
        bl.addEventListener('click',()=>openEventDetail(ev.id));
        slot.appendChild(bl);
      }
    });
    col.appendChild(slot);
    inner.appendChild(col);
  });
}

// ── Right Panel ───────────────────────────────────────────
function renderPanel() {
  const todayStr = fmt(state.today);
  $('todayDateLabel').textContent = longDate(state.today);

  const todayEvs = eventsOn(todayStr);
  $('todayStats').innerHTML = '';
  const chips = todayEvs.length
    ? [`${todayEvs.length} event${todayEvs.length>1?'s':''}`, ...[...new Set(todayEvs.map(e=>e.category))].slice(0,2)]
    : ['No events today'];
  chips.forEach(txt => {
    const c = makeEl('span','today-stat-chip'); c.textContent = txt;
    $('todayStats').appendChild(c);
  });

  const upcoming = [...state.events]
    .filter(e=>e.date>=todayStr)
    .sort((a,b)=>((a.date+(a.time||''))>(b.date+(b.time||'')))?1:-1)
    .slice(0,6);

  $('upcomingList').innerHTML = '';
  if(!upcoming.length){
    $('upcomingList').innerHTML='<div style="font-size:.8rem;color:var(--text-muted);text-align:center;padding:16px">No upcoming events</div>';
  } else {
    upcoming.forEach(ev=>{
      const card = makeEl('div','upcoming-card');
      card.innerHTML=`
        <div style="position:absolute;left:0;top:0;bottom:0;width:4px;background:${ev.color};border-radius:4px 0 0 4px"></div>
        <div class="upcoming-card-title">${esc(ev.title)}</div>
        <div class="upcoming-card-meta">${shortDate(parseD(ev.date))}${ev.time?' · '+shortTime(ev.time):''}</div>
        <span class="upcoming-card-category" style="background:${lighten(ev.color)}">${esc(ev.category)}</span>`;
      card.addEventListener('click',()=>openEventDetail(ev.id));
      $('upcomingList').appendChild(card);
    });
  }
}

// ─── TASKS PAGE ──────────────────────────────────────────────
function renderTasks() {
  const todayStr = fmt(state.today);
  const filter   = state.taskFilter;

  let events = state.events;
  if (filter !== 'all') events = events.filter(e => e.category === filter);

  const upcomingEvs = events.filter(e => e.date > todayStr).sort((a,b)=>a.date>b.date?1:-1);
  const todayEvs    = events.filter(e => e.date === todayStr).sort((a,b)=>a.time>b.time?1:-1);
  const overdueEvs  = events.filter(e => e.date < todayStr).sort((a,b)=>a.date>b.date?1:-1);

  $('tasksSubtitle').textContent = `${state.events.length} total event${state.events.length!==1?'s':''} · filtered by: ${filter}`;
  $('count-upcoming').textContent = upcomingEvs.length;
  $('count-today').textContent    = todayEvs.length;
  $('count-overdue').textContent  = overdueEvs.length;

  fillKanbanCol('cards-upcoming', upcomingEvs);
  fillKanbanCol('cards-today',    todayEvs);
  fillKanbanCol('cards-overdue',  overdueEvs);
}

function fillKanbanCol(colId, events) {
  const col = $(colId);
  col.innerHTML = '';
  if (!events.length) {
    const empty = makeEl('div','tasks-empty'); empty.textContent = 'Nothing here';
    col.appendChild(empty); return;
  }
  events.forEach(ev => {
    const card = makeEl('div','task-card');
    card.innerHTML = `
      <div class="task-card-accent" style="background:${ev.color}"></div>
      <div class="task-card-title">${esc(ev.title)}</div>
      <div class="task-card-meta">${shortDate(parseD(ev.date))}${ev.time?' · '+shortTime(ev.time):''}</div>
      <div class="task-card-footer">
        <span class="task-card-category" style="background:${lighten(ev.color)}">${esc(ev.category)}</span>
        <button class="task-card-delete" data-id="${ev.id}" aria-label="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
        </button>
      </div>`;
    card.querySelector('.task-card-delete').addEventListener('click', e => {
      e.stopPropagation();
      deleteEvent(ev.id);
      renderTasks();
    });
    card.addEventListener('click', () => openEventDetail(ev.id));
    col.appendChild(card);
  });
}

// Filter pills
document.querySelectorAll('.filter-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.filter-pill').forEach(p=>p.classList.remove('active'));
    pill.classList.add('active');
    state.taskFilter = pill.dataset.filter;
    renderTasks();
  });
});

$('tasksAddBtn').addEventListener('click', ()=>openAddModal());

// ─── PREFERENCES PAGE ────────────────────────────────────────
// Save profile
$('saveProfile').addEventListener('click', () => {
  const name  = $('prefName').value.trim();
  const email = $('prefEmail').value.trim();
  if (!name) { $('prefName').focus(); return; }
  state.prefs.name  = name;
  state.prefs.email = email;
  savePrefs(state.prefs);
  applyPrefs();
  showToast('Profile saved!', 'success');
});

// Accent swatches
document.querySelectorAll('.accent-swatch').forEach(swatch => {
  swatch.addEventListener('click', () => {
    state.prefs.sidebarColor = swatch.dataset.color;
    savePrefs(state.prefs);
    applyPrefs();
    showToast('Sidebar colour updated!', 'success');
  });
});

// Toggles
['toggleReminders','toggleDigest','toggleOverdue'].forEach(id => {
  $(id).addEventListener('change', function(){
    const key = { toggleReminders:'reminders', toggleDigest:'digest', toggleOverdue:'overdue' }[id];
    state.prefs[key] = this.checked;
    savePrefs(state.prefs);
  });
});

// Export
$('exportDataBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state.events, null, 2)], { type:'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a'); a.href=url; a.download='planr-events.json'; a.click();
  URL.revokeObjectURL(url);
  showToast('Events exported!', 'success');
});

// Clear all
$('clearDataBtn').addEventListener('click', () => {
  if (!confirm('Delete ALL events? This cannot be undone.')) return;
  state.events = [];
  saveEvents(state.events);
  applyPrefs();
  showToast('All events cleared.', 'error');
});

// ─── ADD EVENT MODAL ─────────────────────────────────────────
let selColor    = '#F5C518';
let selCategory = 'Work';

$('addEventBtn').addEventListener('click', ()=>openAddModal());
$('modalCloseBtn').addEventListener('click',  closeModal);
$('modalCancelBtn').addEventListener('click', closeModal);
$('modalOverlay').addEventListener('click', e=>{ if(e.target===$('modalOverlay')) closeModal(); });

function openAddModal(dateStr) {
  $('modalTitle').textContent  = 'Add New Event';
  $('eventTitle').value = '';
  $('eventDate').value  = dateStr || fmt(state.selectedDate || state.today);
  $('eventTime').value  = '09:00';
  $('eventDesc').value  = '';
  // Reset all-day
  $('allDayCheck').checked = false;
  $('eventTime').classList.remove('allday-disabled');
  selectColor({ color:'#F5C518', category:'Work' });
  $('modalOverlay').classList.add('active');
  setTimeout(()=>$('eventTitle').focus(), 100);
}

function closeModal() { $('modalOverlay').classList.remove('active'); }

// All Day toggle
$('allDayCheck').addEventListener('change', function() {
  if (this.checked) {
    $('eventTime').value = '';
    $('eventTime').classList.add('allday-disabled');
  } else {
    $('eventTime').value = '09:00';
    $('eventTime').classList.remove('allday-disabled');
  }
});

document.querySelectorAll('.color-chip').forEach(chip=>{
  chip.addEventListener('click', ()=>selectColor(chip.dataset));
});

function selectColor({ color, category }) {
  selColor = color; selCategory = category;
  document.querySelectorAll('.color-chip').forEach(c=>c.classList.toggle('active', c.dataset.color===color));
  $('selectedCategory').textContent = category;
}

$('modalSaveBtn').addEventListener('click', () => {
  const title   = $('eventTitle').value.trim();
  const date    = $('eventDate').value;
  const isAllDay = $('allDayCheck').checked;
  if (!title)  { $('eventTitle').style.borderColor='var(--coral)'; setTimeout(()=>{$('eventTitle').style.borderColor='';},1500); return; }
  if (!date)   { showToast('Please pick a date.','error'); return; }
  const ev = {
    id: uid(), title, date,
    time:    isAllDay ? '' : $('eventTime').value,
    allDay:  isAllDay,
    desc:    $('eventDesc').value.trim(),
    color:   selColor,
    category:selCategory,
  };
  state.events.push(ev);
  saveEvents(state.events);
  closeModal();
  if (state.page==='calendar') renderCalendar();
  if (state.page==='home')     renderHome();
  if (state.page==='tasks')    renderTasks();
  showToast(`"${title}" added${isAllDay?' (All day)':''}!`, 'success');
});

// ─── EVENT DETAIL MODAL ───────────────────────────────────────
$('detailCloseBtn').addEventListener('click', closeDetail);
$('detailDoneBtn').addEventListener('click',  closeDetail);
$('eventDetailOverlay').addEventListener('click', e=>{ if(e.target===$('eventDetailOverlay')) closeDetail(); });

function closeDetail() { $('eventDetailOverlay').classList.remove('active'); state.selectedEventId=null; }

function openEventDetail(id) {
  const ev = state.events.find(e=>e.id===id);
  if (!ev) return;
  state.selectedEventId = id;
  $('eventDetailBody').innerHTML = `
    <div style="height:6px;border-radius:6px;background:${ev.color};margin-bottom:16px"></div>
    <div style="font-family:'Playfair Display',serif;font-size:1.5rem;font-weight:900;margin-bottom:8px">${esc(ev.title)}</div>
    <span style="display:inline-block;border-radius:20px;padding:4px 12px;font-size:.72rem;font-weight:700;background:${lighten(ev.color)};margin-bottom:12px">${esc(ev.category)}</span>
    <div style="display:flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:.75rem;color:var(--text-muted);margin-bottom:6px">
      📅 ${longDate(parseD(ev.date))}
    </div>
    ${ev.allDay
      ? `<div style="display:flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:.75rem;color:var(--text-muted);margin-bottom:12px">🌐 All day event</div>`
      : (ev.time ? `<div style="display:flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:.75rem;color:var(--text-muted);margin-bottom:12px">⏰ ${shortTime(ev.time)}</div>` : '')
    }
    ${ev.desc?`<div style="font-size:.875rem;line-height:1.6;color:var(--text-muted);background:var(--cream);border-radius:8px;padding:12px 14px">${esc(ev.desc)}</div>`:''}`;
  $('eventDetailOverlay').classList.add('active');
}

function deleteEvent(id) {
  const ev = state.events.find(e=>e.id===id);
  state.events = state.events.filter(e=>e.id!==id);
  saveEvents(state.events);
  showToast(`"${ev?.title}" deleted.`, 'info');
}

$('eventDeleteBtn').addEventListener('click', () => {
  if (!state.selectedEventId) return;
  deleteEvent(state.selectedEventId);
  closeDetail();
  if (state.page==='calendar') renderCalendar();
  if (state.page==='home')     renderHome();
  if (state.page==='tasks')    renderTasks();
});

// ─── SEARCH ──────────────────────────────────────────────────
$('searchInput').addEventListener('input', function(){
  const q = this.value.toLowerCase().trim();
  if (!q) return;
  const match = state.events.find(e=>
    e.title.toLowerCase().includes(q)||e.category.toLowerCase().includes(q)||(e.desc||'').toLowerCase().includes(q)
  );
  if (match) {
    state.currentDate  = parseD(match.date);
    state.selectedDate = parseD(match.date);
    state.calView      = 'month';
    document.querySelectorAll('.view-btn').forEach(b=>b.classList.remove('active'));
    document.querySelector('[data-view="month"]').classList.add('active');
    navigateTo('calendar');
    this.value = '';
    showToast(`Found: "${match.title}"`, 'info');
  }
});

// ─── KEYBOARD SHORTCUTS ───────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key==='Escape') {
    if (openDropdownId)                                          closeAllDropdowns();
    else if ($('modalOverlay').classList.contains('active'))     closeModal();
    else if ($('eventDetailOverlay').classList.contains('active')) closeDetail();
    else if ($('logoutOverlay').classList.contains('active'))    $('logoutOverlay').classList.remove('active');
  }
  if ((e.ctrlKey||e.metaKey) && e.key==='n') { e.preventDefault(); openAddModal(); }
});

// ─── TOAST ───────────────────────────────────────────────────
function showToast(msg, type='info') {
  const ct = $('toastContainer');
  const t  = makeEl('div',`toast ${type}`);
  t.innerHTML = `${type==='success'?'✓':type==='error'?'✕':'ℹ'} <span>${esc(msg)}</span>`;
  ct.appendChild(t);
  setTimeout(()=>{ t.style.animation='toastOut .3s forwards'; setTimeout(()=>t.remove(),320); }, 3000);
}

// ─── UTIL ────────────────────────────────────────────────────
function makeEl(tag, cls) { const el=document.createElement(tag); el.className=cls; return el; }

// ─── INIT ────────────────────────────────────────────────────
(function init() {
  state.currentDate  = new Date(state.today);
  state.selectedDate = new Date(state.today);
  applyPrefs();
  navigateTo('calendar');
})();
