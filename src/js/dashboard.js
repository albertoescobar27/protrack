import { Storage } from './storage.js';

export function initDashboard() {
  const tasksData = Storage.getTasks();
  
  let totalTasks = 0;
  let completedTasks = 0;

  // Calculate totals
  for (const date in tasksData) {
    const dayTasks = tasksData[date];
    totalTasks += dayTasks.length;
    completedTasks += dayTasks.filter(t => t.completed === true).length;
  }

  // Calculate percentage
  let percentage = 0;
  if (totalTasks > 0) {
    percentage = Math.round((completedTasks / totalTasks) * 100);
  }

  // Calculate Streak
  let streak = 0;
  const today = new Date();
  
  // Create a sorted array of all unique dates with tasks
  const allDates = Object.keys(tasksData).sort((a, b) => new Date(b) - new Date(a)); // Descending order
  
  // Local ISO function to match date strings
  const getLocalISOString = (d) => new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
  const todayStr = getLocalISOString(today);

  // We start checking from today backwards
  let checkDate = new Date(today);
  
  while (true) {
    const dateStr = getLocalISOString(checkDate);
    
    // If we have tasks for this date
    if (tasksData[dateStr] && tasksData[dateStr].length > 0) {
      const dayTasks = tasksData[dateStr];
      const dayTotal = dayTasks.length;
      const dayCompleted = dayTasks.filter(t => t.completed === true).length;
      const dayPercentage = (dayCompleted / dayTotal) * 100;
      
      if (dayPercentage >= 80) {
        streak++;
      } else {
        // Streak broken
        // Only break if it's a past date or today and today already failed
        // Wait, if today is not 80% yet, do we break the streak?
        // Let's assume if a day has < 80% and it's evaluated, it breaks the streak.
        // However, if today is <80% but today is not over, maybe we shouldn't break the historical streak?
        // Let's keep it simple: streak is broken if any day has <80%.
        if (dateStr < todayStr || (dateStr === todayStr && dayPercentage < 80)) {
           break;
        }
      }
    } else {
      // No tasks on this date. Does it break the streak? 
      // Usually yes, a day without tasks means no work done.
      // But if it's today and no tasks added yet, maybe don't break immediately if checking past.
      if (dateStr < todayStr) {
        break; // Past day with 0 tasks breaks streak
      }
    }

    // Go back one day
    checkDate.setDate(checkDate.getDate() - 1);
    
    // Safety check if we ran out of recorded dates (optimisation)
    if (dateStr < allDates[allDates.length - 1] || allDates.length === 0) {
      break;
    }
  }

  // Update UI
  document.getElementById('stat-total-tasks').textContent = totalTasks;
  
  const percEl = document.getElementById('stat-percentage');
  percEl.textContent = percentage;
  
  const progressBar = document.getElementById('stat-progress-bar');
  progressBar.style.width = `${percentage}%`;
  
  if (percentage < 50) {
    percEl.className = 'text-5xl font-bold text-danger';
    progressBar.className = 'absolute bottom-0 left-0 h-1 bg-danger transition-smooth';
  } else {
    percEl.className = 'text-5xl font-bold text-accent';
    progressBar.className = 'absolute bottom-0 left-0 h-1 bg-accent transition-smooth';
  }

  document.getElementById('stat-streak').textContent = streak;
}
