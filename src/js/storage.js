export const Storage = {
  // TASKS
  // Format: { "YYYY-MM-DD": [ { id, text, completed: true|false|"failed", goalId } ] }
  getTasks: () => JSON.parse(localStorage.getItem('protrack_tasks') || '{}'),
  saveTasks: (tasks) => localStorage.setItem('protrack_tasks', JSON.stringify(tasks)),
  
  // GOALS
  // Format: [ { id, title } ]
  getGoals: () => JSON.parse(localStorage.getItem('protrack_goals') || '[]'),
  saveGoals: (goals) => localStorage.setItem('protrack_goals', JSON.stringify(goals)),

  // PLANNER
  // Format: [ "dayIndex-hour" ] array of strings representing blocked cells
  getPlanner: () => JSON.parse(localStorage.getItem('protrack_planner') || '[]'),
  savePlanner: (planner) => localStorage.setItem('protrack_planner', JSON.stringify(planner)),

  // AUTO RULE: Mark incomplete tasks from past days as "failed"
  updatePastTasks: () => {
    const tasks = Storage.getTasks();
    const today = new Date();
    // Use local date string YYYY-MM-DD
    const todayStr = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    let updated = false;

    for (const date in tasks) {
      if (date < todayStr) {
        const updatedTasks = tasks[date].map(task => {
          if (task.completed === false) {
            updated = true;
            return { ...task, completed: 'failed' };
          }
          return task;
        });
        tasks[date] = updatedTasks;
      }
    }
    
    if (updated) {
      Storage.saveTasks(tasks);
    }
  }
};
