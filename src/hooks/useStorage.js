import { useState, useEffect } from 'react';

const getInitialTasks = () => JSON.parse(localStorage.getItem('protrack_tasks') || '{}');
const getInitialGoals = () => JSON.parse(localStorage.getItem('protrack_goals') || '[]');
const getInitialPlanner = () => JSON.parse(localStorage.getItem('protrack_planner') || '[]');
const getInitialTaskTemplates = () => JSON.parse(localStorage.getItem('protrack_task_templates') || '[]');

export function useStorage() {
  const [tasks, setTasksState] = useState(getInitialTasks);
  const [goals, setGoalsState] = useState(getInitialGoals);
  const [planner, setPlannerState] = useState(getInitialPlanner);
  const [taskTemplates, setTaskTemplatesState] = useState(getInitialTaskTemplates);

  const setTasks = (newTasks) => {
    let nextTasks;
    if (typeof newTasks === 'function') {
      nextTasks = newTasks(tasks);
    } else {
      nextTasks = newTasks;
    }
    setTasksState(nextTasks);
    localStorage.setItem('protrack_tasks', JSON.stringify(nextTasks));

    // Guardar plantillas únicas
    const templatesSet = new Set(taskTemplates);
    let added = false;
    Object.values(nextTasks).forEach(dayTasks => {
      dayTasks.forEach(t => {
        const text = t.text?.trim();
        if (text && !templatesSet.has(text)) {
          templatesSet.add(text);
          added = true;
        }
      });
    });
    if (added) {
      const newTemplates = Array.from(templatesSet);
      setTaskTemplatesState(newTemplates);
      localStorage.setItem('protrack_task_templates', JSON.stringify(newTemplates));
    }
  };

  const setGoals = (newGoals) => {
    let nextGoals;
    if (typeof newGoals === 'function') {
      nextGoals = newGoals(goals);
    } else {
      nextGoals = newGoals;
    }
    setGoalsState(nextGoals);
    localStorage.setItem('protrack_goals', JSON.stringify(nextGoals));
  };

  const setPlanner = (newPlanner) => {
    let nextPlanner;
    if (typeof newPlanner === 'function') {
      nextPlanner = newPlanner(planner);
    } else {
      nextPlanner = newPlanner;
    }
    setPlannerState(nextPlanner);
    localStorage.setItem('protrack_planner', JSON.stringify(nextPlanner));
  };

  useEffect(() => {
    // AUTO RULE: Mark incomplete tasks from past days as "failed"
    const today = new Date();
    // Use local date string YYYY-MM-DD
    const todayStr = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    let updated = false;

    const currentTasks = getInitialTasks();
    const updatedTasksObj = { ...currentTasks };

    for (const date in updatedTasksObj) {
      if (date < todayStr) {
        const dateTasks = updatedTasksObj[date].map(task => {
          if (task.completed === false) {
            updated = true;
            return { ...task, completed: 'failed' };
          }
          return task;
        });
        updatedTasksObj[date] = dateTasks;
      }
    }
    
    if (updated) {
      setTasksState(updatedTasksObj);
      localStorage.setItem('protrack_tasks', JSON.stringify(updatedTasksObj));
    }
  }, []);

  return {
    tasks,
    setTasks,
    goals,
    setGoals,
    planner,
    setPlanner,
    taskTemplates
  };
}
