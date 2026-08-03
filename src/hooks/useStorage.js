import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

export function useStorage() {
  const { user } = useAuth();
  const [tasks, setTasksState] = useState({});
  const [goals, setGoalsState] = useState([]);
  const [planner, setPlannerState] = useState([]);
  const [taskTemplates, setTaskTemplatesState] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const migrationRunForUser = useRef(null);

  useEffect(() => {
    if (!user) {
      setTasksState({});
      setGoalsState([]);
      setPlannerState([]);
      setTaskTemplatesState([]);
      setLoadingData(false);
      return;
    }

    const loadData = async () => {
      setLoadingData(true);
      try {
        // Load Goals
        const { data: goalsData } = await supabase.from('goals').select('*');
        if (goalsData) {
          setGoalsState(goalsData.map(g => ({
            id: g.id,
            title: g.title,
            notes: g.notes || []
          })));
        }

        // Load Tasks
        const { data: tasksData } = await supabase.from('tasks').select('*');
        if (tasksData) {
          const tasksMap = {};
          tasksData.forEach(t => {
            if (!tasksMap[t.date]) tasksMap[t.date] = [];
            tasksMap[t.date].push({
              id: t.id,
              text: t.text,
              completed: t.completed === 'true' ? true : (t.completed === 'false' ? false : t.completed),
              goalId: t.goal_id,
              time: t.time,
              recurringGroupId: t.recurring_group_id
            });
          });
          setTasksState(tasksMap);
        }

        // Load Planner
        const { data: plannerData } = await supabase.from('planner_cells').select('*');
        if (plannerData) {
          setPlannerState(plannerData.map(p => p.cell_id));
        }

        // Load Templates
        const { data: templatesData } = await supabase.from('task_templates').select('*');
        if (templatesData) {
          setTaskTemplatesState(templatesData.map(t => t.text));
        }
      } catch (err) {
        console.error('Error loading data:', err);
      }
      setLoadingData(false);
    };

    loadData();
  }, [user]);

  const setTasks = async (newTasksInput) => {
    if (!user) return;
    const nextTasks = typeof newTasksInput === 'function' ? newTasksInput(tasks) : newTasksInput;
    
    const oldFlat = Object.values(tasks).flat();
    const newFlat = Object.values(nextTasks).flat();
    
    const oldIds = new Set(oldFlat.map(t => t.id));
    const newIds = new Set(newFlat.map(t => t.id));
    
    const added = newFlat.filter(t => !oldIds.has(t.id));
    const deleted = oldFlat.filter(t => !newIds.has(t.id));
    const updated = newFlat.filter(t => {
      const old = oldFlat.find(o => o.id === t.id);
      return old && JSON.stringify(old) !== JSON.stringify(t);
    });

    setTasksState(nextTasks);

    if (added.length > 0) {
      await supabase.from('tasks').insert(added.map(t => {
        // find date key for this task
        const date = Object.keys(nextTasks).find(d => nextTasks[d].some(x => x.id === t.id));
        return {
          id: t.id.toString(),
          date,
          text: t.text,
          completed: String(t.completed),
          goal_id: t.goalId || null,
          time: t.time || null,
          recurring_group_id: t.recurringGroupId || null
        };
      }));
    }
    
    if (updated.length > 0) {
      for (const t of updated) {
        const date = Object.keys(nextTasks).find(d => nextTasks[d].some(x => x.id === t.id));
        await supabase.from('tasks').update({
          date,
          text: t.text,
          completed: String(t.completed),
          goal_id: t.goalId || null,
          time: t.time || null,
          recurring_group_id: t.recurringGroupId || null
        }).eq('id', t.id.toString());
      }
    }
    
    if (deleted.length > 0) {
      for (const t of deleted) {
        await supabase.from('tasks').delete().eq('id', t.id.toString());
      }
    }
  };

  const setGoals = async (newGoalsInput) => {
    if (!user) return;
    const nextGoals = typeof newGoalsInput === 'function' ? newGoalsInput(goals) : newGoalsInput;
    
    const oldIds = new Set(goals.map(g => g.id));
    const newIds = new Set(nextGoals.map(g => g.id));
    
    const added = nextGoals.filter(g => !oldIds.has(g.id));
    const deleted = goals.filter(g => !newIds.has(g.id));
    const updated = nextGoals.filter(g => {
      const old = goals.find(o => o.id === g.id);
      return old && JSON.stringify(old) !== JSON.stringify(g);
    });

    setGoalsState(nextGoals);

    if (added.length > 0) {
      await supabase.from('goals').insert(added.map(g => ({
        id: g.id.toString(),
        title: g.title,
        notes: g.notes || []
      })));
    }
    
    if (updated.length > 0) {
      for (const g of updated) {
        await supabase.from('goals').update({
          title: g.title,
          notes: g.notes || []
        }).eq('id', g.id.toString());
      }
    }
    
    if (deleted.length > 0) {
      for (const g of deleted) {
        await supabase.from('goals').delete().eq('id', g.id.toString());
      }
    }
  };

  const setPlanner = async (newPlannerInput) => {
    if (!user) return;
    const nextPlanner = typeof newPlannerInput === 'function' ? newPlannerInput(planner) : newPlannerInput;
    
    const oldSet = new Set(planner);
    const newSet = new Set(nextPlanner);
    
    const added = nextPlanner.filter(c => !oldSet.has(c));
    const deleted = planner.filter(c => !newSet.has(c));

    setPlannerState(nextPlanner);

    if (added.length > 0) {
      await supabase.from('planner_cells').insert(added.map(c => ({ cell_id: c })));
    }
    
    if (deleted.length > 0) {
      for (const c of deleted) {
        await supabase.from('planner_cells').delete().eq('cell_id', c);
      }
    }
  };

  const setTaskTemplates = async (newTemplatesInput) => {
    if (!user) return;
    const nextTemplates = typeof newTemplatesInput === 'function' ? newTemplatesInput(taskTemplates) : newTemplatesInput;
    
    const oldSet = new Set(taskTemplates);
    const newSet = new Set(nextTemplates);
    
    const added = nextTemplates.filter(t => !oldSet.has(t));
    const deleted = taskTemplates.filter(t => !newSet.has(t));

    setTaskTemplatesState(nextTemplates);

    if (added.length > 0) {
      await supabase.from('task_templates').insert(added.map(t => ({ text: t })));
    }
    
    if (deleted.length > 0) {
      for (const t of deleted) {
        await supabase.from('task_templates').delete().eq('text', t);
      }
    }
  };

  useEffect(() => {
    if (!user || loadingData || Object.keys(tasks).length === 0) return;
    if (migrationRunForUser.current === user.id) return;
    migrationRunForUser.current = user.id;
    
    // AUTO RULE: Mark incomplete tasks from past days as "failed"
    // and automatically create a copy in the current day
    const today = new Date();
    const todayStr = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    let updated = false;

    const updatedTasksObj = { ...tasks };
    const draggedTasks = [];
    
    const existingTodayTexts = new Set();
    if (updatedTasksObj[todayStr]) {
      updatedTasksObj[todayStr].forEach(t => existingTodayTexts.add(t.text.toLowerCase().trim()));
    }

    for (const date in updatedTasksObj) {
      if (date < todayStr) {
        const dateTasks = updatedTasksObj[date].map(task => {
          if (task.completed === false) {
            updated = true;
            if (!task.recurringGroupId) {
              const taskText = task.text.toLowerCase().trim();
              if (!existingTodayTexts.has(taskText)) {
                draggedTasks.push({
                  ...task,
                  id: Date.now() + Math.random().toString(36).substring(2, 11),
                  completed: false
                });
                existingTodayTexts.add(taskText);
              }
            }
            return { ...task, completed: 'failed' };
          }
          return task;
        });
        updatedTasksObj[date] = dateTasks;
      }
    }
    
    if (draggedTasks.length > 0) {
      if (!updatedTasksObj[todayStr]) {
        updatedTasksObj[todayStr] = [];
      }
      updatedTasksObj[todayStr] = [...updatedTasksObj[todayStr], ...draggedTasks];
      updated = true;
    }

    if (updated) {
      // call our wrapped setTasks which will diff and push to supabase
      setTasks(updatedTasksObj);
    }
    // Only run this once on mount/load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loadingData]);

  return {
    tasks,
    setTasks,
    goals,
    setGoals,
    planner,
    setPlanner,
    taskTemplates,
    setTaskTemplates,
    loadingData
  };
}
