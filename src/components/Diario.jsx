import React, { useState } from 'react';

const getLocalISOString = (date) => {
  return new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
};

export default function Diario({ tasks, setTasks, goals, taskTemplates }) {
  const [text, setText] = useState('');
  const [goalId, setGoalId] = useState('');
  const [time, setTime] = useState('');
  const [isRepeat, setIsRepeat] = useState(false);
  const [selectedRepeatDays, setSelectedRepeatDays] = useState(new Set());
  
  const [editingTask, setEditingTask] = useState(null);
  const [recurringScope, setRecurringScope] = useState('single');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Diario always operates on today's date
  const selectedDateStr = getLocalISOString(new Date());

  const toggleDaySelection = (dayValue) => {
    setSelectedRepeatDays(prev => {
      const next = new Set(prev);
      if (next.has(dayValue)) next.delete(dayValue);
      else next.add(dayValue);
      return next;
    });
  };

  const handleRepeatCheckboxChange = (e) => {
    const checked = e.target.checked;
    setIsRepeat(checked);
    if (checked && selectedRepeatDays.size === 0) {
      const dateObj = new Date(selectedDateStr + 'T12:00:00');
      toggleDaySelection(dateObj.getDay());
    } else if (!checked) {
      setSelectedRepeatDays(new Set());
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const allTasks = { ...tasks };

    if (editingTask) {
      // Editing logic
      const editingTaskId = editingTask.id;
      const editingTaskDate = editingTask.dateStr;
      const dayTasks = allTasks[editingTaskDate] || [];
      const editingTaskIndex = dayTasks.findIndex(t => t.id === editingTaskId);
      
      if (editingTaskIndex === -1) {
        cancelEdit();
        return;
      }

      const originalTask = dayTasks[editingTaskIndex];
      const originalGroupId = originalTask.recurringGroupId;

      if (originalGroupId && !isRepeat) {
        // Delete all other occurrences
        for (const date in allTasks) {
          allTasks[date] = allTasks[date].filter(t => {
            if (t.recurringGroupId === originalGroupId) {
              return date === editingTaskDate && t.id === editingTaskId;
            }
            return true;
          });
          if (allTasks[date].length === 0) delete allTasks[date];
        }
        // Convert to single task
        const taskInDay = allTasks[editingTaskDate].find(t => t.id === editingTaskId);
        if (taskInDay) {
          taskInDay.text = text;
          taskInDay.goalId = goalId || null;
          taskInDay.time = time ? parseInt(time) : null;
          delete taskInDay.recurringGroupId;
        }
      } else if (recurringScope === 'all' && originalGroupId) {
          // Update all
          for (const date in allTasks) {
            allTasks[date] = allTasks[date].map(t => {
              if (t.recurringGroupId === originalGroupId) {
                return { ...t, text, goalId: goalId || null, time: time ? parseInt(time) : null };
              }
              return t;
            });
          }

          // Regenerate futures
          for (const date in allTasks) {
            if (date >= editingTaskDate) {
              allTasks[date] = allTasks[date].filter(t => t.recurringGroupId !== originalGroupId);
              if (allTasks[date].length === 0) delete allTasks[date];
            }
          }

          const startYear = new Date(editingTaskDate + 'T12:00:00').getFullYear();
          const endYearDate = new Date(startYear, 11, 31);
          let currentDateIter = new Date(editingTaskDate + 'T12:00:00');
          let tasksAddedCount = 0;
          
          while (currentDateIter <= endYearDate) {
            const dayOfWeek = currentDateIter.getDay();
            if (selectedRepeatDays.has(dayOfWeek)) {
              const dateStr = getLocalISOString(currentDateIter);
              if (!allTasks[dateStr]) allTasks[dateStr] = [];
              const isEditingDate = dateStr === editingTaskDate;
              const completedState = isEditingDate ? originalTask.completed : false;

              const newTask = {
                id: isEditingDate ? editingTaskId : (Date.now().toString() + '-' + tasksAddedCount),
                text,
                completed: completedState,
                goalId: goalId || null,
                time: time ? parseInt(time) : null,
                recurringGroupId: originalGroupId
              };
              allTasks[dateStr] = [...allTasks[dateStr], newTask];
              tasksAddedCount++;
            }
            currentDateIter.setDate(currentDateIter.getDate() + 1);
          }
      } else {
        // Modify ONLY this single occurrence
        originalTask.text = text;
        originalTask.goalId = goalId || null;
        originalTask.time = time ? parseInt(time) : null;

        if (isRepeat && !originalGroupId && selectedRepeatDays.size > 0) {
          const newGroupId = 'group-' + Date.now().toString();
          originalTask.recurringGroupId = newGroupId;

          const startYear = new Date(editingTaskDate + 'T12:00:00').getFullYear();
          const endYearDate = new Date(startYear, 11, 31);
          let currentDateIter = new Date(editingTaskDate + 'T12:00:00');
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
                time: time ? parseInt(time) : null,
                recurringGroupId: newGroupId
              };
              allTasks[dateStr] = [...allTasks[dateStr], newTask];
              tasksAddedCount++;
            }
            currentDateIter.setDate(currentDateIter.getDate() + 1);
          }
        }
      }
    } else {
      // Add new task
      if (isRepeat && selectedRepeatDays.size > 0) {
        const startYear = new Date(selectedDateStr + 'T12:00:00').getFullYear();
        const endYearDate = new Date(startYear, 11, 31);
        let currentDateIter = new Date(selectedDateStr + 'T12:00:00');
        const groupId = 'group-' + Date.now().toString();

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
              time: time ? parseInt(time) : null,
              recurringGroupId: groupId
            };
            allTasks[dateStr] = [...allTasks[dateStr], newTask];
            tasksAddedCount++;
          }
          currentDateIter.setDate(currentDateIter.getDate() + 1);
        }
      } else {
        if (!allTasks[selectedDateStr]) allTasks[selectedDateStr] = [];
        const newTask = {
          id: Date.now().toString(),
          text,
          completed: false,
          goalId: goalId || null,
          time: time ? parseInt(time) : null
        };
        allTasks[selectedDateStr] = [...allTasks[selectedDateStr], newTask];
      }
    }

    setTasks(allTasks);
    cancelEdit();
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setText('');
    setGoalId('');
    setTime('');
    setIsRepeat(false);
    setSelectedRepeatDays(new Set());
    setRecurringScope('single');
    setIsModalOpen(false);
  };

  const startEdit = (task) => {
    setEditingTask({ ...task, dateStr: selectedDateStr });
    setText(task.text);
    setGoalId(task.goalId || '');
    setTime(task.time ? task.time.toString() : '');
    setIsModalOpen(true);
    
    if (task.recurringGroupId) {
      setIsRepeat(true);
      const days = new Set();
      Object.keys(tasks).forEach(date => {
        tasks[date].forEach(t => {
          if (t.recurringGroupId === task.recurringGroupId) {
            const weekday = new Date(date + 'T12:00:00').getDay();
            days.add(weekday);
          }
        });
      });
      setSelectedRepeatDays(days);
      setRecurringScope('single');
    } else {
      setIsRepeat(false);
      setSelectedRepeatDays(new Set());
    }
  };

  const toggleCompletion = (taskId, completed) => {
    const dayTasks = tasks[selectedDateStr] || [];
    const newTasks = {
      ...tasks,
      [selectedDateStr]: dayTasks.map(t => t.id === taskId ? { ...t, completed } : t)
    };
    setTasks(newTasks);
  };

  const deleteTask = (taskId) => {
    const dayTasks = tasks[selectedDateStr] || [];
    const newDayTasks = dayTasks.filter(t => t.id !== taskId);
    const newTasks = { ...tasks, [selectedDateStr]: newDayTasks };
    if (newDayTasks.length === 0) delete newTasks[selectedDateStr];
    setTasks(newTasks);
  };

  const dateObj = new Date(selectedDateStr + 'T12:00:00');
  const dateTitle = dateObj.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const dayTasks = tasks[selectedDateStr] || [];

  const weekDays = [
    { label: 'L', value: 1 },
    { label: 'M', value: 2 },
    { label: 'M', value: 3 },
    { label: 'J', value: 4 },
    { label: 'V', value: 5 },
    { label: 'S', value: 6 },
    { label: 'D', value: 0 },
  ];

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto h-full flex flex-col">
      <div className="mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-xl md:text-3xl font-bold text-text-dark tracking-tight capitalize">
            Mi Diario
          </h2>
          <p className="text-slate-500 mt-2 font-medium">{dateTitle}</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-accent hover:bg-accent-hover text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-smooth shadow-md hover:shadow-lg flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Nueva Tarea
        </button>
      </div>
      
      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300"
          onClick={(e) => { if (e.target === e.currentTarget) cancelEdit(); }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 overflow-hidden transform transition-smooth duration-300">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-text-dark">{editingTask ? 'Editar Tarea' : 'Nueva Tarea'}</h3>
              <button onClick={cancelEdit} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">&times;</button>
            </div>
            
            <div className="p-6">
              <datalist id="diario-task-templates">
                {(taskTemplates || []).map((t, idx) => (
                  <option key={idx} value={t} />
                ))}
              </datalist>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="w-full">
                  <input 
                    type="text" 
                    required 
                    list="diario-task-templates"
                    placeholder="¿Qué necesitas hacer hoy?" 
                    value={text}
                    onChange={e => setText(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-smooth text-base shadow-inner"
                  />
                </div>
                
                <div className="flex flex-col md:flex-row gap-3 w-full">
                  <select
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full md:flex-1 px-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm shadow-sm"
                  >
                    <option value="">🕒 Sin hora</option>
                    {Array.from({length: 17}, (_, i) => i + 6).map(h => {
                      const ampm = h >= 12 ? 'PM' : 'AM';
                      const displayHour = h > 12 ? h - 12 : h;
                      return <option key={h} value={h}>{displayHour}:00 {ampm}</option>;
                    })}
                  </select>
                  <select 
                    value={goalId}
                    onChange={e => setGoalId(e.target.value)}
                    className="w-full md:flex-1 px-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm shadow-sm"
                  >
                    <option value="">🎯 Sin objetivo (Opcional)</option>
                    {goals.map(g => (
                      <option key={g.id} value={g.id}>{g.title}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-700 w-fit select-none">
                    <input 
                      type="checkbox" 
                      checked={isRepeat}
                      onChange={handleRepeatCheckboxChange}
                      className="w-4 h-4 text-accent focus:ring-accent border-slate-300 rounded cursor-pointer"
                    />
                    <span>Repetir esta tarea otros días</span>
                  </label>
                  
                  {isRepeat && (
                    <div className="flex flex-col gap-2 mt-2 bg-slate-50 p-4 rounded-xl border border-slate-200 transition-all duration-300">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Días de la semana:</span>
                      <div className="flex flex-wrap gap-2">
                        {weekDays.map(day => {
                          const isSelected = selectedRepeatDays.has(day.value);
                          return (
                            <button 
                              key={day.value}
                              type="button" 
                              onClick={() => toggleDaySelection(day.value)}
                              className={`w-10 h-10 rounded-lg border text-sm font-bold transition-smooth flex items-center justify-center select-none ${
                                isSelected 
                                  ? 'bg-accent text-white border-accent shadow-md shadow-accent/20' 
                                  : 'bg-white border-slate-200 hover:border-accent hover:text-accent text-slate-600'
                              }`}
                            >
                              {day.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {editingTask?.recurringGroupId && isRepeat && (
                    <div className="flex flex-col gap-2 mt-2 bg-blue-50/50 p-4 rounded-xl border border-blue-100 transition-all duration-300">
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Aplicar edición a:</span>
                      <div className="flex gap-6 mt-1">
                        <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 select-none font-medium">
                          <input 
                            type="radio" 
                            name="diario-edit-recurring-scope" 
                            value="single" 
                            checked={recurringScope === 'single'}
                            onChange={e => setRecurringScope(e.target.value)}
                            className="w-4 h-4 text-accent focus:ring-accent border-slate-300 cursor-pointer"
                          />
                          <span>Solo hoy</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 select-none font-medium">
                          <input 
                            type="radio" 
                            name="diario-edit-recurring-scope" 
                            value="all" 
                            checked={recurringScope === 'all'}
                            onChange={e => setRecurringScope(e.target.value)}
                            className="w-4 h-4 text-accent focus:ring-accent border-slate-300 cursor-pointer"
                          />
                          <span>Toda la serie</span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                  <button type="button" onClick={cancelEdit} className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-2.5 rounded-xl text-sm font-semibold transition-smooth">
                    Cancelar
                  </button>
                  <button type="submit" className="bg-accent hover:bg-accent-hover text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-smooth shadow-md hover:shadow-lg flex items-center gap-2">
                    {editingTask ? '💾 Guardar Cambios' : '➕ Añadir Tarea'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col min-h-0">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Tareas de Hoy
          <span className="ml-auto bg-slate-100 text-slate-600 text-xs py-1 px-3 rounded-full font-bold">
            {dayTasks.filter(t => t.completed === true).length} / {dayTasks.length}
          </span>
        </h3>
        
        <div className="flex flex-col gap-3 flex-1 overflow-y-auto pr-2 no-scrollbar">
          {dayTasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <svg className="w-16 h-16 mb-4 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <p className="text-lg">No tienes tareas para hoy.</p>
              <p className="text-sm mt-1">¡Añade una arriba para empezar!</p>
            </div>
          ) : (
            dayTasks.map(task => {
              const isFailed = task.completed === 'failed';
              let itemStyle = 'p-4 rounded-xl border flex items-start gap-4 transition-smooth hover:shadow-sm group ';
              
              if (task.completed === true) {
                itemStyle += 'bg-slate-50 border-slate-200 opacity-70 line-through text-slate-500';
              } else if (isFailed) {
                itemStyle += 'bg-danger-light border-danger/30 text-danger';
              } else {
                itemStyle += 'bg-white border-slate-200 text-text-dark';
              }

              return (
                <div key={task.id} className={itemStyle}>
                  <div className="w-11 h-11 flex items-center justify-center flex-shrink-0 -ml-2 -mt-2">
                    <input 
                      type="checkbox" 
                      checked={task.completed === true}
                      disabled={isFailed}
                      onChange={e => toggleCompletion(task.id, e.target.checked)}
                      className={`w-6 h-6 text-accent focus:ring-accent border-slate-300 rounded cursor-pointer ${isFailed ? 'cursor-not-allowed opacity-50' : ''}`}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-base font-medium">
                      {task.time && (
                        <span className="inline-block mr-2 text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                          {task.time > 12 ? task.time - 12 : task.time}:00 {task.time >= 12 ? 'PM' : 'AM'}
                        </span>
                      )}
                      {task.text}
                    </p>
                    {task.goalId && goals.find(g => g.id === task.goalId) && (
                      <div className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        {goals.find(g => g.id === task.goalId).title}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button 
                      onClick={() => startEdit(task)}
                      title="Editar tarea"
                      className="p-2 hover:bg-slate-100 rounded-lg transition-smooth text-slate-400 hover:text-accent"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => deleteTask(task.id)}
                      title="Eliminar tarea"
                      className="p-2 text-slate-400 hover:text-danger hover:bg-danger-light rounded-lg transition-smooth"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
