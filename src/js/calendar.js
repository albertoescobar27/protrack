import { Storage } from './storage.js';
import { getGoalsForSelect } from './goals.js';

let currentDate = new Date();
let selectedDateStr = null;
let selectedRepeatDays = new Set();
let editingTaskId = null;
let editingTaskDate = null;

export function initCalendar() {
  renderCalendar();
  setupEventListeners();
}

function renderCalendar() {
  const grid = document.getElementById('calendar-grid');
  const monthYearLabel = document.getElementById('cal-month-year');
  grid.innerHTML = '';

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Localized month name
  const monthName = new Date(year, month).toLocaleString('es-ES', { month: 'long' });
  monthYearLabel.textContent = `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const todayStr = getLocalISOString(new Date());

  // Padding days (empty cells before 1st of month)
  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'bg-slate-50 min-h-[100px] p-2';
    grid.appendChild(emptyCell);
  }

  const tasksData = Storage.getTasks();

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = getLocalISOString(new Date(year, month, day));
    const cell = document.createElement('div');
    const isToday = dateStr === todayStr;
    const isPast = dateStr < todayStr;
    
    let cellClass = 'bg-white min-h-[100px] p-2 cursor-pointer transition-smooth hover:bg-slate-50 flex flex-col gap-1 relative border-t-2 border-transparent ';
    if (isToday) cellClass += ' !border-t-accent bg-blue-50/30 ';

    cell.className = cellClass;
    cell.onclick = () => openTasksModal(dateStr);

    const dayNumber = document.createElement('div');
    dayNumber.className = `text-sm font-medium ${isToday ? 'text-accent' : 'text-slate-700'}`;
    dayNumber.textContent = day;
    cell.appendChild(dayNumber);

    // Render tiny indicators for tasks
    const dayTasks = tasksData[dateStr] || [];
    if (dayTasks.length > 0) {
      const indicators = document.createElement('div');
      indicators.className = 'flex flex-col gap-1 mt-1';
      
      const maxIndicators = 3;
      dayTasks.slice(0, maxIndicators).forEach(task => {
        const dot = document.createElement('div');
        let taskColor = 'bg-slate-200'; // Default uncompleted future
        
        if (task.completed === true) taskColor = 'bg-accent text-white';
        else if (task.completed === 'failed') taskColor = 'bg-danger-light text-danger border border-danger/20';
        else if (isPast) taskColor = 'bg-danger-light text-danger'; // Should be handled by auto-rule, but just in case
        
        dot.className = `text-[10px] leading-tight px-1 py-0.5 rounded truncate ${taskColor}`;
        dot.textContent = task.text;
        indicators.appendChild(dot);
      });

      if (dayTasks.length > maxIndicators) {
        const more = document.createElement('div');
        more.className = 'text-[10px] text-slate-400 font-medium pl-1';
        more.textContent = `+${dayTasks.length - maxIndicators} más`;
        indicators.appendChild(more);
      }
      
      cell.appendChild(indicators);
    }

    grid.appendChild(cell);
  }
}

function openTasksModal(dateStr) {
  resetRepeatDays();
  selectedDateStr = dateStr;
  const modal = document.getElementById('daily-tasks-modal');
  const title = document.getElementById('modal-date-title');
  const content = document.getElementById('daily-tasks-content');
  const selectGoal = document.getElementById('select-task-goal');
  
  // Format title
  const dateObj = new Date(dateStr + 'T12:00:00'); // avoid timezone shifting
  title.textContent = dateObj.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  
  // Populate goals
  selectGoal.innerHTML = '<option value="">(Sin obj.)</option>' + getGoalsForSelect();

  renderTasksList();

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  // Small timeout to allow display:flex to apply before opacity transition
  setTimeout(() => {
    modal.classList.remove('opacity-0');
    content.classList.remove('scale-95');
  }, 10);
}

function closeTasksModal() {
  resetRepeatDays();
  const modal = document.getElementById('daily-tasks-modal');
  const content = document.getElementById('daily-tasks-content');
  
  modal.classList.add('opacity-0');
  content.classList.add('scale-95');
  
  setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    selectedDateStr = null;
    renderCalendar(); // Refresh calendar to show new indicators
  }, 300);
}

function resetRepeatDays() {
  selectedRepeatDays.clear();
  document.querySelectorAll('.day-selector-btn').forEach(btn => {
    btn.classList.remove('bg-accent', 'text-white', 'border-accent', 'shadow-sm', 'shadow-accent/20');
    btn.classList.add('bg-slate-50', 'border-slate-200');
  });
  const checkbox = document.getElementById('checkbox-task-repeat');
  if (checkbox) checkbox.checked = false;
  
  const container = document.getElementById('repeat-days-container');
  if (container) {
    container.classList.remove('flex');
    container.classList.add('hidden');
  }
}

function handleRepeatCheckboxChange(e) {
  const container = document.getElementById('repeat-days-container');
  if (e.target.checked) {
    container.classList.remove('hidden');
    container.classList.add('flex');
    // Pre-select the weekday of the selected date if no day is selected yet
    if (selectedRepeatDays.size === 0 && selectedDateStr) {
      const dateObj = new Date(selectedDateStr + 'T12:00:00');
      const dayOfWeek = dateObj.getDay(); // 0 is Sunday, 1 is Monday, etc.
      
      const dayBtn = document.querySelector(`.day-selector-btn[data-day="${dayOfWeek}"]`);
      if (dayBtn) {
        toggleDaySelection(dayBtn, dayOfWeek);
      }
    }
  } else {
    container.classList.remove('flex');
    container.classList.add('hidden');
    resetRepeatDays();
  }
}

function toggleDaySelection(btn, dayValue) {
  if (selectedRepeatDays.has(dayValue)) {
    selectedRepeatDays.delete(dayValue);
    btn.classList.remove('bg-accent', 'text-white', 'border-accent', 'shadow-sm', 'shadow-accent/20');
    btn.classList.add('bg-slate-50', 'border-slate-200');
  } else {
    selectedRepeatDays.add(dayValue);
    btn.classList.add('bg-accent', 'text-white', 'border-accent', 'shadow-sm', 'shadow-accent/20');
    btn.classList.remove('bg-slate-50', 'border-slate-200');
  }
}

function renderTasksList() {
  const list = document.getElementById('daily-tasks-list');
  list.innerHTML = '';
  
  if (!selectedDateStr) return;
  
  const allTasks = Storage.getTasks();
  const dayTasks = allTasks[selectedDateStr] || [];
  
  if (dayTasks.length === 0) {
    list.innerHTML = '<p class="text-sm text-slate-400 text-center py-4">No hay tareas para este día.</p>';
    return;
  }

  const goals = Storage.getGoals();
  const todayStr = getLocalISOString(new Date());
  const isPast = selectedDateStr < todayStr;

  dayTasks.forEach(task => {
    const item = document.createElement('div');
    let itemStyle = 'p-3 rounded-lg border flex items-start gap-3 transition-smooth ';
    
    if (task.completed === true) {
      itemStyle += 'bg-slate-50 border-slate-200 opacity-60 line-through text-slate-500';
    } else if (task.completed === 'failed' || (isPast && !task.completed)) {
      itemStyle += 'bg-danger-light border-danger/30 text-danger';
    } else {
      itemStyle += 'bg-white border-slate-200 text-text-dark';
    }
    
    item.className = itemStyle;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed === true;
    checkbox.className = 'mt-1 w-4 h-4 text-accent focus:ring-accent border-slate-300 rounded cursor-pointer';
    // Cannot change state if it's already failed
    if (task.completed === 'failed') {
      checkbox.disabled = true;
      checkbox.className += ' cursor-not-allowed opacity-50';
    } else {
      checkbox.onchange = (e) => toggleTaskCompletion(task.id, e.target.checked);
    }

    const content = document.createElement('div');
    content.className = 'flex-1';
    
    const text = document.createElement('p');
    text.className = 'text-sm font-medium';
    text.textContent = task.text;
    content.appendChild(text);

    if (task.goalId) {
      const goal = goals.find(g => g.id === task.goalId);
      if (goal) {
        const badge = document.createElement('span');
        badge.className = 'inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500';
        badge.textContent = goal.title;
        content.appendChild(badge);
      }
    }

    item.appendChild(checkbox);
    item.appendChild(content);

    // Action buttons container
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'flex items-center gap-1.5 self-center flex-shrink-0';

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.innerHTML = `
      <svg class="w-4 h-4 text-slate-400 hover:text-accent transition-smooth" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
      </svg>
    `;
    editBtn.className = 'p-1 hover:bg-slate-100 rounded-md transition-smooth flex items-center justify-center';
    editBtn.title = 'Editar tarea';
    editBtn.onclick = () => startEditTask(task, selectedDateStr);
    
    // Delete button
    const delBtn = document.createElement('button');
    delBtn.innerHTML = '&times;';
    delBtn.className = 'text-slate-400 hover:text-danger text-xl px-1 hover:bg-slate-100 rounded-md transition-smooth flex items-center justify-center h-6 w-6 pb-1';
    delBtn.onclick = () => deleteTask(task.id);

    actionsContainer.appendChild(editBtn);
    actionsContainer.appendChild(delBtn);
    
    item.appendChild(actionsContainer);

    list.appendChild(item);
  });
}

function startEditTask(task, dateStr) {
  editingTaskId = task.id;
  editingTaskDate = dateStr;

  const input = document.getElementById('input-task-desc');
  const selectGoal = document.getElementById('select-task-goal');
  const submitBtn = document.getElementById('btn-submit-task');
  const cancelBtn = document.getElementById('btn-cancel-edit');
  const scopeContainer = document.getElementById('edit-recurring-scope-container');

  input.value = task.text;
  selectGoal.value = task.goalId || "";
  if (submitBtn) submitBtn.textContent = "Guardar";
  if (cancelBtn) cancelBtn.classList.remove('hidden');

  if (task.recurringGroupId) {
    // Show repetition options
    const repeatCheckbox = document.getElementById('checkbox-task-repeat');
    if (repeatCheckbox) repeatCheckbox.checked = true;

    const repeatContainer = document.getElementById('repeat-days-container');
    if (repeatContainer) {
      repeatContainer.classList.remove('hidden');
      repeatContainer.classList.add('flex');
    }

    // Identify and light up current recurrence weekdays
    selectedRepeatDays.clear();
    const allTasks = Storage.getTasks();
    for (const date in allTasks) {
      allTasks[date].forEach(t => {
        if (t.recurringGroupId === task.recurringGroupId) {
          const weekday = new Date(date + 'T12:00:00').getDay();
          selectedRepeatDays.add(weekday);
        }
      });
    }

    document.querySelectorAll('.day-selector-btn').forEach(btn => {
      const dayValue = parseInt(btn.dataset.day, 10);
      if (selectedRepeatDays.has(dayValue)) {
        btn.classList.add('bg-accent', 'text-white', 'border-accent', 'shadow-sm', 'shadow-accent/20');
        btn.classList.remove('bg-slate-50', 'border-slate-200');
      } else {
        btn.classList.remove('bg-accent', 'text-white', 'border-accent', 'shadow-sm', 'shadow-accent/20');
        btn.classList.add('bg-slate-50', 'border-slate-200');
      }
    });

    // Show recurring scope container
    if (scopeContainer) {
      scopeContainer.classList.remove('hidden');
      scopeContainer.classList.add('flex');
    }
    // Set default selection to "single"
    const radioSingle = document.querySelector('input[name="edit-recurring-scope"][value="single"]');
    if (radioSingle) radioSingle.checked = true;
  } else {
    // Hide repetition and scope containers
    const repeatCheckbox = document.getElementById('checkbox-task-repeat');
    if (repeatCheckbox) repeatCheckbox.checked = false;

    const repeatContainer = document.getElementById('repeat-days-container');
    if (repeatContainer) {
      repeatContainer.classList.remove('flex');
      repeatContainer.classList.add('hidden');
    }

    if (scopeContainer) {
      scopeContainer.classList.remove('flex');
      scopeContainer.classList.add('hidden');
    }
    selectedRepeatDays.clear();
    document.querySelectorAll('.day-selector-btn').forEach(btn => {
      btn.classList.remove('bg-accent', 'text-white', 'border-accent', 'shadow-sm', 'shadow-accent/20');
      btn.classList.add('bg-slate-50', 'border-slate-200');
    });
  }
}

function cancelEditTask() {
  editingTaskId = null;
  editingTaskDate = null;

  const input = document.getElementById('input-task-desc');
  const selectGoal = document.getElementById('select-task-goal');
  const submitBtn = document.getElementById('btn-submit-task');
  const cancelBtn = document.getElementById('btn-cancel-edit');
  const scopeContainer = document.getElementById('edit-recurring-scope-container');

  if (input) input.value = "";
  if (selectGoal) selectGoal.value = "";
  if (submitBtn) submitBtn.textContent = "Añadir";
  if (cancelBtn) cancelBtn.classList.add('hidden');
  if (scopeContainer) {
    scopeContainer.classList.remove('flex');
    scopeContainer.classList.add('hidden');
  }

  resetRepeatDays();
}

function addTask(e) {
  e.preventDefault();
  if (!selectedDateStr) return;

  const input = document.getElementById('input-task-desc');
  const selectGoal = document.getElementById('select-task-goal');
  const repeatCheckbox = document.getElementById('checkbox-task-repeat');
  const isRepeat = repeatCheckbox ? repeatCheckbox.checked : false;

  const text = input.value.trim();
  const goalId = selectGoal.value;
  
  if (!text) return;

  const allTasks = Storage.getTasks();

  if (editingTaskId !== null) {
    // Mode: EDIT TASK
    const dayTasks = allTasks[editingTaskDate] || [];
    const editingTaskIndex = dayTasks.findIndex(t => t.id === editingTaskId);
    
    if (editingTaskIndex === -1) {
      cancelEditTask();
      return;
    }

    const originalTask = dayTasks[editingTaskIndex];
    const originalGroupId = originalTask.recurringGroupId;

    const scopeRadio = document.querySelector('input[name="edit-recurring-scope"]:checked');
    const scope = scopeRadio ? scopeRadio.value : 'single';

    if (scope === 'all' && originalGroupId) {
      // Modify ALL occurrences of this recurring series
      
      // If repeat was unchecked, remove recurrence and delete other future occurrences
      if (!isRepeat) {
        // Delete all OTHER occurrences of this group from editingTaskDate onwards
        for (const date in allTasks) {
          if (date >= editingTaskDate) {
            allTasks[date] = allTasks[date].filter(t => {
              if (t.recurringGroupId === originalGroupId) {
                // Keep ONLY the one we are currently editing (which is on editingTaskDate)
                return date === editingTaskDate && t.id === editingTaskId;
              }
              return true;
            });
            if (allTasks[date].length === 0) delete allTasks[date];
          }
        }
        
        // Convert the editing task to a single task
        const taskInDay = (allTasks[editingTaskDate] || []).find(t => t.id === editingTaskId);
        if (taskInDay) {
          taskInDay.text = text;
          taskInDay.goalId = goalId || null;
          delete taskInDay.recurringGroupId;
        }
      } else {
        // Repeat is still checked, maybe weekdays changed
        // First, update text and goal on ALL occurrences (past and future)
        for (const date in allTasks) {
          allTasks[date].forEach(t => {
            if (t.recurringGroupId === originalGroupId) {
              t.text = text;
              t.goalId = goalId || null;
            }
          });
        }

        // Delete all future occurrences (from editingTaskDate onwards)
        for (const date in allTasks) {
          if (date >= editingTaskDate) {
            allTasks[date] = allTasks[date].filter(t => {
              // Delete all tasks in the group on or after editingTaskDate, except we'll regenerate them
              return t.recurringGroupId !== originalGroupId;
            });
            if (allTasks[date].length === 0) delete allTasks[date];
          }
        }

        // Regenerate future occurrences on the new weekdays starting from editingTaskDate
        const startYear = new Date(editingTaskDate + 'T12:00:00').getFullYear();
        const endYearDate = new Date(startYear, 11, 31);
        
        let currentDateIter = new Date(editingTaskDate + 'T12:00:00');
        let tasksAddedCount = 0;
        
        while (currentDateIter <= endYearDate) {
          const dayOfWeek = currentDateIter.getDay();
          if (selectedRepeatDays.has(dayOfWeek)) {
            const dateStr = getLocalISOString(currentDateIter);
            if (!allTasks[dateStr]) allTasks[dateStr] = [];
            
            // If it is today, preserve completion state of the edited task!
            const isEditingDate = dateStr === editingTaskDate;
            const completedState = isEditingDate ? originalTask.completed : false;

            const newTask = {
              id: isEditingDate ? editingTaskId : (Date.now().toString() + '-' + tasksAddedCount),
              text,
              completed: completedState,
              goalId: goalId || null,
              recurringGroupId: originalGroupId
            };
            
            allTasks[dateStr] = [...allTasks[dateStr], newTask];
            tasksAddedCount++;
          }
          currentDateIter.setDate(currentDateIter.getDate() + 1);
        }
      }
    } else {
      // Modify ONLY this single occurrence
      originalTask.text = text;
      originalTask.goalId = goalId || null;

      // If they turned on repetition for a task that was single before:
      if (isRepeat && !originalGroupId && selectedRepeatDays.size > 0) {
        const newGroupId = 'group-' + Date.now().toString();
        originalTask.recurringGroupId = newGroupId;

        // Generate copies starting from editingTaskDate (excluding editingTaskDate since it is updated in place)
        const startYear = new Date(editingTaskDate + 'T12:00:00').getFullYear();
        const endYearDate = new Date(startYear, 11, 31);
        
        let currentDateIter = new Date(editingTaskDate + 'T12:00:00');
        // Start tomorrow to avoid duplicate on editingTaskDate
        currentDateIter.setDate(currentDateIter.getDate() + 1);
        
        let tasksAddedCount = 0;
        while (currentDateIter <= endYearDate) {
          const dayOfWeek = currentDateIter.getDay();
          if (selectedRepeatDays.has(dayOfWeek)) {
            const dateStr = getLocalISOString(currentDateIter);
            if (!allTasks[dateStr]) allTasks[dateStr] = [];
            
            const newTask = {
              id: Date.now().toString() + '-' + tasksAddedCount,
              text,
              completed: false,
              goalId: goalId || null,
              recurringGroupId: newGroupId
            };
            allTasks[dateStr] = [...allTasks[dateStr], newTask];
            tasksAddedCount++;
          }
          currentDateIter.setDate(currentDateIter.getDate() + 1);
        }
      }
    }

    Storage.saveTasks(allTasks);
    cancelEditTask(); // Exit edit mode
    renderTasksList();
    return;
  }

  if (isRepeat && selectedRepeatDays.size > 0) {
    // Generate tasks for all selected weekdays until the end of the current year
    const startYear = new Date(selectedDateStr + 'T12:00:00').getFullYear();
    const endYearDate = new Date(startYear, 11, 31); // December 31st of the selected date's year
    
    let currentDateIter = new Date(selectedDateStr + 'T12:00:00');
    const groupId = 'group-' + Date.now().toString(); // unique id for the series if ever needed

    let tasksAddedCount = 0;
    while (currentDateIter <= endYearDate) {
      const dayOfWeek = currentDateIter.getDay(); // 0-6
      if (selectedRepeatDays.has(dayOfWeek)) {
        const dateStr = getLocalISOString(currentDateIter);
        if (!allTasks[dateStr]) allTasks[dateStr] = [];
        
        const newTask = {
          id: Date.now().toString() + '-' + tasksAddedCount,
          text,
          completed: false,
          goalId: goalId || null,
          recurringGroupId: groupId
        };
        allTasks[dateStr] = [...allTasks[dateStr], newTask];
        tasksAddedCount++;
      }
      // Increment by 1 day
      currentDateIter.setDate(currentDateIter.getDate() + 1);
    }
  } else {
    // Standard single day task
    if (!allTasks[selectedDateStr]) allTasks[selectedDateStr] = [];

    const newTask = {
      id: Date.now().toString(),
      text,
      completed: false,
      goalId: goalId || null
    };

    allTasks[selectedDateStr] = [...allTasks[selectedDateStr], newTask];
  }

  Storage.saveTasks(allTasks);

  input.value = '';
  resetRepeatDays(); // Reset recurrence state & inputs
  renderTasksList();
}

function toggleTaskCompletion(taskId, isCompleted) {
  if (!selectedDateStr) return;
  const allTasks = Storage.getTasks();
  const dayTasks = allTasks[selectedDateStr];
  
  allTasks[selectedDateStr] = dayTasks.map(t => 
    t.id === taskId ? { ...t, completed: isCompleted } : t
  );
  
  Storage.saveTasks(allTasks);
  renderTasksList();
}

function deleteTask(taskId) {
  if (!selectedDateStr) return;
  const allTasks = Storage.getTasks();
  allTasks[selectedDateStr] = allTasks[selectedDateStr].filter(t => t.id !== taskId);
  
  if (allTasks[selectedDateStr].length === 0) {
    delete allTasks[selectedDateStr];
  }
  
  Storage.saveTasks(allTasks);
  renderTasksList();
}

function getLocalISOString(date) {
  return new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
}

function setupEventListeners() {
  document.getElementById('cal-prev').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
  });

  document.getElementById('close-modal').addEventListener('click', closeTasksModal);
  document.getElementById('form-add-task').addEventListener('submit', addTask);

  const cancelBtn = document.getElementById('btn-cancel-edit');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', cancelEditTask);
  }
  
  // Handle repeat checkbox toggle
  const repeatCheckbox = document.getElementById('checkbox-task-repeat');
  if (repeatCheckbox) {
    repeatCheckbox.addEventListener('change', handleRepeatCheckboxChange);
  }

  // Handle weekday button selection
  document.querySelectorAll('.day-selector-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const dayValue = parseInt(btn.dataset.day, 10);
      toggleDaySelection(btn, dayValue);
    });
  });
  
  // Close modal on outside click
  document.getElementById('daily-tasks-modal').addEventListener('click', (e) => {
    if (e.target.id === 'daily-tasks-modal') closeTasksModal();
  });
}
