import React, { useMemo } from 'react';

export default function Dashboard({ tasks, goals }) {
  const stats = useMemo(() => {
    let total = 0;
    let completed = 0;
    
    // Get today's local date string
    const today = new Date();
    const todayStr = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    // Convert to array of dates and sort descending
    const dates = Object.keys(tasks).sort((a, b) => b.localeCompare(a));
    
    // Calculate total and completed ONLY for today and past days
    Object.keys(tasks).forEach(dateStr => {
      if (dateStr <= todayStr) {
        const dayTasks = tasks[dateStr];
        total += dayTasks.length;
        completed += dayTasks.filter(t => t.completed === true).length;
      }
    });

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    // Calculate Streak (>= 80% daily completion)
    let streak = 0;
    
    let currentDate = new Date(todayStr);

    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayTasks = tasks[dateStr] || [];
      
      if (dayTasks.length > 0) {
        const dayCompleted = dayTasks.filter(t => t.completed === true).length;
        const dayPercentage = (dayCompleted / dayTasks.length) * 100;
        
        if (dayPercentage >= 80) {
          streak++;
        } else if (dateStr < todayStr) {
          // Break streak if it's a past day with < 80%
          break;
        } else {
          // It's today and < 80%, we don't break streak yet, we just look at yesterday
        }
      } else if (dateStr < todayStr) {
        // No tasks on a past day -> break streak
        break;
      }
      
      // go to previous day
      currentDate.setDate(currentDate.getDate() - 1);
      
      // fail safe
      if (streak > 365) break; 
    }

    return { total, percentage, streak };
  }, [tasks]);

  const goalStats = useMemo(() => {
    if (!goals) return [];
    
    const today = new Date();
    const todayStr = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    
    const goalData = {};
    goals.forEach(g => {
      goalData[g.id] = { id: g.id, title: g.title, total: 0, completed: 0 };
    });

    Object.keys(tasks).forEach(dateStr => {
      if (dateStr <= todayStr) {
        tasks[dateStr].forEach(t => {
          if (t.goalId && goalData[t.goalId]) {
            goalData[t.goalId].total += 1;
            if (t.completed === true) {
              goalData[t.goalId].completed += 1;
            }
          }
        });
      }
    });

    const goalList = Object.values(goalData).map(g => {
      return {
        ...g,
        percentage: g.total === 0 ? 0 : Math.round((g.completed / g.total) * 100)
      };
    });

    // Ordenar por total de tareas descendente
    goalList.sort((a, b) => b.total - a.total);

    return goalList;
  }, [tasks, goals]);

  return (
    <section className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6 md:mb-8">
          <h2 className="text-xl md:text-3xl font-bold tracking-tight">Dashboard de Productividad</h2>
          <p className="text-slate-500 mt-1 text-sm md:text-base">Analiza tu rendimiento y consistencia.</p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          {/* Stats Cards */}
          <div className="glass-panel p-6 flex flex-col justify-center items-center text-center">
            <h3 className="text-slate-500 font-medium text-sm mb-2">Total de Tareas</h3>
            <div className="text-5xl font-bold text-text-dark">{stats.total}</div>
          </div>
          <div className="glass-panel p-6 flex flex-col justify-center items-center text-center relative overflow-hidden max-w-full">
            <div 
              className="absolute bottom-0 left-0 h-1 bg-accent transition-smooth" 
              style={{ width: `${stats.percentage}%` }}
            ></div>
            <h3 className="text-slate-500 font-medium text-sm mb-2">Porcentaje Cumplido</h3>
            <div className="text-5xl font-bold text-accent"><span>{stats.percentage}</span>%</div>
          </div>
          <div className="glass-panel p-6 flex flex-col justify-center items-center text-center sm:col-span-2 lg:col-span-1">
            <h3 className="text-slate-500 font-medium text-sm mb-2">Racha de Productividad (&gt;= 80%)</h3>
            <div className="text-5xl font-bold text-orange-500 flex items-center gap-2">
              <span>{stats.streak}</span> <span className="text-xl">🔥</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">Días consecutivos</p>
          </div>
        </div>

        {goalStats.length > 0 && (
          <div className="glass-panel p-4 md:p-8 mt-6 md:mt-8">
            <header className="mb-6">
              <h3 className="text-lg md:text-2xl font-bold tracking-tight text-text-dark">Progreso por Objetivo</h3>
              <p className="text-sm text-slate-500 mt-1">Descubre en qué objetivos estás enfocando más tu tiempo.</p>
            </header>
            
            <div className="flex flex-col gap-4">
              {goalStats.map(goal => (
                <div key={goal.id} className="bg-white p-4 md:p-5 rounded-xl border border-slate-100 shadow-sm transition-smooth hover:shadow-md">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-1">
                    <h4 className="font-semibold text-text-dark text-base md:text-lg">{goal.title}</h4>
                    <div className="text-sm font-medium text-slate-500">
                      <span className="text-text-dark font-bold">{goal.completed}</span> / {goal.total} tareas
                    </div>
                  </div>
                  <div className="relative w-full max-w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out ${goal.percentage >= 80 ? 'bg-green-500' : goal.percentage >= 40 ? 'bg-accent' : 'bg-orange-400'}`}
                      style={{ width: `${goal.percentage}%` }}
                    ></div>
                  </div>
                  <div className="mt-2 text-right text-xs font-bold text-slate-400">
                    {goal.percentage}% Completado
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
