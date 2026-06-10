import React from 'react';

export default function Goals({ goals, setGoals, tasks, setTasks }) {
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
    <section className="p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Objetivos en Curso</h2>
            <p className="text-slate-500 mt-1">Define y haz seguimiento a tus metas a largo plazo.</p>
          </div>
          <button 
            onClick={handleNewGoal}
            className="bg-accent hover:bg-accent-hover text-white px-5 py-2.5 rounded-lg font-medium transition-smooth shadow-sm"
          >
            + Nuevo Objetivo
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

              return (
                <div key={goal.id} className="glass-panel p-6 relative group transition-smooth hover:shadow-md">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-l-xl"></div>
                  
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-text-dark">{goal.title}</h3>
                    <div className="opacity-0 group-hover:opacity-100 transition-smooth flex gap-2">
                      <button onClick={() => editGoal(goal.id, goal.title)} className="text-xs opacity-70 hover:opacity-100">
                        ✏️
                      </button>
                      <button onClick={() => deleteGoal(goal.id)} className="text-xs opacity-70 hover:opacity-100">
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="text-sm text-slate-500 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{completedLinked} / {totalLinked} tareas completadas</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
