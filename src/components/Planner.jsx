import React from 'react';

const START_HOUR = 6; // 6:00 AM
const END_HOUR = 22; // 10:00 PM

export default function Planner({ planner, setPlanner, tasks }) {
  const toggleCell = (cellId) => {
    let blockedCells = [...planner];
    if (blockedCells.includes(cellId)) {
      blockedCells = blockedCells.filter(id => id !== cellId);
    } else {
      blockedCells.push(cellId);
    }
    setPlanner(blockedCells);
  };

  const totalHours = planner.length;

  const hours = [];
  for (let h = START_HOUR; h <= END_HOUR; h++) {
    hours.push(h);
  }

  const days = [0, 1, 2, 3, 4, 5, 6];

  // Calcular las fechas de la semana actual (Lunes a Domingo)
  const getDatesForCurrentWeek = () => {
    const today = new Date();
    const dayOfWeek = today.getDay(); 
    const distToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    const monday = new Date(today);
    monday.setDate(today.getDate() - distToMonday);
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
      weekDates.push(dateStr);
    }
    return weekDates;
  };

  const weekDates = getDatesForCurrentWeek();

  return (
    <section className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6 md:mb-8">
          <h2 className="text-xl md:text-3xl font-bold tracking-tight">Planificador Semanal</h2>
          <p className="text-slate-500 mt-1 text-sm md:text-base">Bloquea horas para tus objetivos y visualiza tus tareas de la semana (6:00 AM - 10:00 PM).</p>
        </header>

        <div className="glass-panel p-4 md:p-6 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <h3 className="text-base sm:text-lg font-medium">Horas Semanales Bloqueadas:</h3>
          <div className="text-2xl sm:text-3xl font-bold text-accent"><span>{totalHours}</span> h</div>
        </div>

        <div className="glass-panel overflow-x-auto no-scrollbar">
          <div className="min-w-[700px] md:min-w-0">
            <div className="grid grid-cols-8 gap-px bg-slate-200 border-b border-slate-200">
              <div className="bg-slate-50 p-3 text-center text-sm font-semibold text-slate-500">Hora</div>
              <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700 flex flex-col"><span>Lunes</span><span className="text-[10px] text-slate-400 font-normal">{weekDates[0].slice(5)}</span></div>
              <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700 flex flex-col"><span>Martes</span><span className="text-[10px] text-slate-400 font-normal">{weekDates[1].slice(5)}</span></div>
              <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700 flex flex-col"><span>Miércoles</span><span className="text-[10px] text-slate-400 font-normal">{weekDates[2].slice(5)}</span></div>
              <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700 flex flex-col"><span>Jueves</span><span className="text-[10px] text-slate-400 font-normal">{weekDates[3].slice(5)}</span></div>
              <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700 flex flex-col"><span>Viernes</span><span className="text-[10px] text-slate-400 font-normal">{weekDates[4].slice(5)}</span></div>
              <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700 flex flex-col"><span>Sábado</span><span className="text-[10px] text-slate-400 font-normal">{weekDates[5].slice(5)}</span></div>
              <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700 flex flex-col"><span>Domingo</span><span className="text-[10px] text-slate-400 font-normal">{weekDates[6].slice(5)}</span></div>
            </div>
            <div className="flex flex-col gap-px bg-slate-200 h-[600px] overflow-y-auto no-scrollbar">
              {hours.map(hour => {
                const ampm = hour >= 12 ? 'PM' : 'AM';
                const displayHour = hour > 12 ? hour - 12 : hour;
                
                return (
                  <div key={hour} className="grid grid-cols-8 gap-px border-b border-slate-200 shrink-0">
                    <div className="bg-slate-50 p-2 text-xs font-medium text-slate-500 text-center flex items-center justify-center">
                      {displayHour}:00 {ampm}
                    </div>
                    {days.map(day => {
                      const cellId = `${day}-${hour}`;
                      const isBlocked = planner.includes(cellId);
                      
                      const dateStr = weekDates[day];
                      const dayTasks = tasks && tasks[dateStr] ? tasks[dateStr] : [];
                      const hourTasks = dayTasks.filter(t => t.time === hour);
                      
                      return (
                        <div
                          key={day}
                          onClick={() => toggleCell(cellId)}
                          className={`bg-white p-1 min-h-[50px] cursor-pointer transition-smooth border border-transparent hover:border-slate-300 relative ${
                            isBlocked ? 'bg-blue-50/50' : ''
                          }`}
                        >
                          {isBlocked && (
                            <div className="absolute inset-0 bg-accent/10"></div>
                          )}
                          <div className="relative z-10 flex flex-col gap-1 w-full h-full">
                            {hourTasks.map(t => (
                              <div key={t.id} className="text-[10px] bg-accent text-white px-1.5 py-0.5 rounded shadow-sm truncate" title={t.text}>
                                {t.text}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
