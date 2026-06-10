import React, { useMemo } from 'react';

export default function Dashboard({ tasks }) {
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

  return (
    <section className="p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard de Productividad</h2>
          <p className="text-slate-500 mt-1">Analiza tu rendimiento y consistencia.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Stats Cards */}
          <div className="glass-panel p-6 flex flex-col justify-center items-center text-center">
            <h3 className="text-slate-500 font-medium text-sm mb-2">Total de Tareas</h3>
            <div className="text-5xl font-bold text-text-dark">{stats.total}</div>
          </div>
          <div className="glass-panel p-6 flex flex-col justify-center items-center text-center relative overflow-hidden">
            <div 
              className="absolute bottom-0 left-0 h-1 bg-accent transition-smooth" 
              style={{ width: `${stats.percentage}%` }}
            ></div>
            <h3 className="text-slate-500 font-medium text-sm mb-2">Porcentaje Cumplido</h3>
            <div className="text-5xl font-bold text-accent"><span>{stats.percentage}</span>%</div>
          </div>
          <div className="glass-panel p-6 flex flex-col justify-center items-center text-center">
            <h3 className="text-slate-500 font-medium text-sm mb-2">Racha de Productividad (&gt;= 80%)</h3>
            <div className="text-5xl font-bold text-orange-500 flex items-center gap-2">
              <span>{stats.streak}</span> <span className="text-xl">🔥</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">Días consecutivos</p>
          </div>
        </div>

      </div>
    </section>
  );
}
