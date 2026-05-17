import './style.css';
import { Storage } from './js/storage.js';
import { initCalendar } from './js/calendar.js';
import { initPlanner } from './js/planner.js';
import { initGoals } from './js/goals.js';
import { initDashboard } from './js/dashboard.js';

function setupRouter() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const sections = document.querySelectorAll('.section-view');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // update active button styles
      navBtns.forEach(b => {
        b.classList.remove('bg-blue-50', 'text-accent');
        b.classList.add('text-slate-600');
      });
      btn.classList.add('bg-blue-50', 'text-accent');
      btn.classList.remove('text-slate-600');

      // show/hide sections
      const target = btn.dataset.target;
      sections.forEach(sec => {
        if (sec.id === `section-${target}`) {
          sec.classList.remove('hidden');
          sec.classList.add('block');
        } else {
          sec.classList.remove('block');
          sec.classList.add('hidden');
        }
      });
      
      // Notify section activation
      if (target === 'dashboard') initDashboard();
      if (target === 'calendar') initCalendar(); // refresh in case goals changed
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  Storage.updatePastTasks();
  setupRouter();
  
  // Initialize modules
  initGoals();
  initCalendar();
  initPlanner();
});
