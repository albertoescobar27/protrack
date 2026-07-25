import React, { useState } from 'react';

export default function Goals({ goals, setGoals, tasks, setTasks, taskTemplates, setTaskTemplates }) {
  const [noteInputs, setNoteInputs] = useState({});
  const [selectedGoalId, setSelectedGoalId] = useState(null);

  const handleNoteInputChange = (goalId, value) => {
    setNoteInputs(prev => ({ ...prev, [goalId]: value }));
  };

  const addNote = (goalId) => {
    const text = (noteInputs[goalId] || '').trim();
    if (!text) return;
    
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        const newNote = { id: Date.now().toString() + Math.random().toString(36).substr(2, 5), text };
        return { ...g, notes: [...(g.notes || []), newNote] };
      }
      return g;
    }));
    
    setNoteInputs(prev => ({ ...prev, [goalId]: '' }));
  };

  const deleteNote = (goalId, noteId) => {
    if (window.confirm('¿Eliminar esta nota?')) {
      setGoals(goals.map(g => {
        if (g.id === goalId) {
          return { ...g, notes: (g.notes || []).filter(n => n.id !== noteId) };
        }
        return g;
      }));
    }
  };

  const convertToTemplate = (text) => {
    if (taskTemplates.includes(text)) {
      alert('Esta plantilla ya existe.');
      return;
    }
    setTaskTemplates([...taskTemplates, text]);
    alert(`Plantilla "${text}" creada exitosamente.`);
  };

  const handleNewGoal = () => {
    const title = prompt('Introduce el nombre del nuevo objetivo:');
    if (title && title.trim()) {
      const newGoals = [
        ...goals,
        {
          id: Date.now().toString(),
          title: title.trim()
        }
      ];
      setGoals(newGoals);
    }
  };

  const editGoal = (id, currentTitle) => {
    const newTitle = prompt('Editar nombre del objetivo:', currentTitle);
    if (newTitle && newTitle.trim()) {
      setGoals(goals.map(g => g.id === id ? { ...g, title: newTitle.trim() } : g));
    }
  };

  const deleteGoal = (id) => {
    if (window.confirm('¿Estás seguro de eliminar este objetivo?')) {
      setGoals(goals.filter(g => g.id !== id));
      
      // Remove link from tasks
      let updated = false;
      const newTasks = { ...tasks };
      for (const date in newTasks) {
        const updatedDay = newTasks[date].map(t => {
          if (t.goalId === id) {
            updated = true;
            return { ...t, goalId: null };
          }
          return t;
        });
        newTasks[date] = updatedDay;
      }
      if (updated) {
        setTasks(newTasks);
      }
    }
  };

  return (
    <section className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl md:text-3xl font-bold tracking-tight">Objetivos en Curso</h2>
            <p className="text-slate-500 mt-1 text-sm md:text-base">Define y haz seguimiento a tus metas a largo plazo.</p>
          </div>
          <button 
            onClick={handleNewGoal}
            className="bg-accent hover:bg-accent-hover text-white px-5 py-2.5 rounded-lg font-medium transition-smooth shadow-sm w-full sm:w-auto text-center"
          >
            + Nuevo Objetivo
          </button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {goals.length === 0 ? (
            <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 rounded-xl">
              <p className="text-slate-400 font-medium">No has definido ningún objetivo aún.</p>
            </div>
          ) : (
            goals.map(goal => {
              let totalLinked = 0;
              let completedLinked = 0;
              
              Object.values(tasks).forEach(dayTasks => {
                dayTasks.forEach(t => {
                  if (t.goalId === goal.id) {
                    totalLinked++;
                    if (t.completed === true) completedLinked++;
                  }
                });
              });

              const notesCount = (goal.notes || []).length;

              return (
                <div 
                  key={goal.id} 
                  className="glass-panel p-6 relative group transition-smooth hover:shadow-md flex flex-col cursor-pointer"
                  onClick={() => setSelectedGoalId(goal.id)}
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-l-xl"></div>
                  
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-text-dark">{goal.title}</h3>
                    <div className="opacity-0 group-hover:opacity-100 transition-smooth flex gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); editGoal(goal.id, goal.title); }} 
                        className="text-xs opacity-70 hover:opacity-100 p-1" 
                        title="Editar objetivo"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); deleteGoal(goal.id); }} 
                        className="text-xs opacity-70 hover:opacity-100 p-1" 
                        title="Eliminar objetivo"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="text-sm text-slate-500 flex items-center gap-2 mb-4">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{completedLinked} / {totalLinked} tareas vinculadas completadas</span>
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                    <span className="text-slate-600 font-medium flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      {notesCount} {notesCount === 1 ? 'nota disponible' : 'notas disponibles'}
                    </span>
                    <span className="text-accent text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">Ver notas &rarr;</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Notes Modal */}
      {selectedGoalId && (
        (() => {
          const goal = goals.find(g => g.id === selectedGoalId);
          if (!goal) return null;
          return (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animation-fade-in" onClick={() => setSelectedGoalId(null)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] border border-slate-100" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h3 className="text-xl font-extrabold text-text-dark">{goal.title}</h3>
                    <p className="text-sm text-slate-500 mt-1 font-medium">Notas y Tareas Futuras</p>
                  </div>
                  <button onClick={() => setSelectedGoalId(null)} className="text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors p-2 rounded-full">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto flex-1 bg-slate-50/30">
                  {(goal.notes || []).length === 0 ? (
                    <div className="text-center py-12 flex flex-col items-center">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </div>
                      <p className="text-slate-500 font-medium">No hay notas aún para este objetivo.</p>
                      <p className="text-slate-400 text-sm mt-1">Escribe una idea abajo para empezar.</p>
                    </div>
                  ) : (
                    <ul className="flex flex-col gap-3">
                      {(goal.notes || []).map(note => (
                        <li key={note.id} className="flex justify-between items-start gap-3 bg-white p-3.5 rounded-xl shadow-sm border border-slate-100 group/note transition-smooth hover:border-slate-200">
                          <span className="text-slate-700 break-words flex-1 mt-0.5 text-sm font-medium leading-relaxed">{note.text}</span>
                          <div className="flex opacity-0 group-hover/note:opacity-100 transition-opacity gap-1.5 shrink-0">
                            <button 
                              onClick={() => convertToTemplate(note.text)}
                              title="Convertir en plantilla de tarea"
                              className="text-accent hover:text-accent-hover p-2 rounded-lg hover:bg-blue-50 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                              </svg>
                            </button>
                            <button 
                              onClick={() => deleteNote(goal.id, note.id)}
                              title="Eliminar nota"
                              className="text-slate-400 hover:text-danger p-2 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                
                <div className="p-5 border-t border-slate-100 bg-white">
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                    <input 
                      type="text" 
                      placeholder="Escribe una nueva nota o idea..."
                      value={noteInputs[goal.id] || ''}
                      onChange={(e) => handleNoteInputChange(goal.id, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addNote(goal.id)}
                      className="w-full sm:flex-1 text-sm px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-smooth shadow-sm bg-slate-50 focus:bg-white"
                      autoFocus
                    />
                    <button 
                      onClick={() => addNote(goal.id)}
                      className="bg-accent hover:bg-accent-hover text-white px-5 py-3 rounded-xl text-sm font-bold transition-smooth shadow-sm flex items-center justify-center gap-2 w-full sm:w-auto"
                      title="Añadir nota"
                    >
                      <span>Añadir</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()
      )}
    </section>
  );
}
