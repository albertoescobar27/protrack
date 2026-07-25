import React, { useState } from 'react';
import DailyTasksModal from './DailyTasksModal';

export default function Calendar({ tasks, setTasks, goals, taskTemplates }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = new Date(year, month).toLocaleString('es-ES', { month: 'long' });
  const displayMonthYear = `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const getLocalISOString = (date) => {
    return new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
  };

  const todayStr = getLocalISOString(new Date());

  const paddingDays = Array.from({ length: firstDay }, (_, i) => i);
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <section className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl md:text-3xl font-bold tracking-tight">Calendario Mensual</h2>
            <p className="text-slate-500 mt-1 text-sm md:text-base">Registra y visualiza el historial de tus tareas diarias.</p>
          </div>
          <div className="flex gap-2 self-end sm:self-auto">
            <button onClick={prevMonth} className="p-2 glass-panel hover:bg-slate-50 transition-smooth">&larr;</button>
            <div className="px-4 py-2 glass-panel font-semibold min-w-[150px] text-center text-sm md:text-base">{displayMonthYear}</div>
            <button onClick={nextMonth} className="p-2 glass-panel hover:bg-slate-50 transition-smooth">&rarr;</button>
          </div>
        </header>

        <div className="glass-panel p-4 md:p-6 overflow-x-auto no-scrollbar">
          <div className="min-w-[640px] md:min-w-0">
            <div className="grid grid-cols-7 gap-px bg-slate-200 mb-px text-sm font-semibold text-slate-500 text-center">
              <div className="bg-white py-2">Dom</div>
              <div className="bg-white py-2">Lun</div>
              <div className="bg-white py-2">Mar</div>
              <div className="bg-white py-2">Mié</div>
              <div className="bg-white py-2">Jue</div>
              <div className="bg-white py-2">Vie</div>
              <div className="bg-white py-2">Sáb</div>
            </div>
            <div className="grid grid-cols-7 gap-px bg-slate-200">
              {paddingDays.map((i) => (
                <div key={`pad-${i}`} className="bg-slate-50 min-h-[100px] p-2"></div>
              ))}
              
              {monthDays.map((day) => {
                const dateObj = new Date(year, month, day);
                const dateStr = getLocalISOString(dateObj);
                const isToday = dateStr === todayStr;
                const isPast = dateStr < todayStr;
                const dayTasks = tasks[dateStr] || [];

                return (
                  <div
                    key={dateStr}
                    onClick={() => setSelectedDateStr(dateStr)}
                    className={`bg-white min-h-[100px] p-2 cursor-pointer transition-smooth hover:bg-slate-50 flex flex-col gap-1 relative border-t-2 border-transparent ${
                      isToday ? '!border-t-accent bg-blue-50/30' : ''
                    }`}
                  >
                    <div className={`text-sm font-medium ${isToday ? 'text-accent' : 'text-slate-700'}`}>
                      {day}
                    </div>
                    
                    {dayTasks.length > 0 && (
                      <div className="flex flex-col gap-1 mt-1">
                        {dayTasks.slice(0, 3).map((task) => {
                          let taskColor = 'bg-slate-200 text-slate-700'; // Default uncompleted future
                          
                          if (task.completed === true) taskColor = 'bg-accent text-white';
                          else if (task.completed === 'failed') taskColor = 'bg-danger-light text-danger border border-danger/20';
                          else if (isPast) taskColor = 'bg-danger-light text-danger';

                          return (
                            <div
                              key={task.id}
                              className={`text-[10px] leading-tight px-1 py-0.5 rounded truncate ${taskColor}`}
                            >
                              {task.text}
                            </div>
                          );
                        })}
                        {dayTasks.length > 3 && (
                          <div className="text-[10px] text-slate-400 font-medium pl-1">
                            +{dayTasks.length - 3} más
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {selectedDateStr && (
        <DailyTasksModal
          selectedDateStr={selectedDateStr}
          onClose={() => setSelectedDateStr(null)}
          tasks={tasks}
          setTasks={setTasks}
          goals={goals}
          taskTemplates={taskTemplates}
        />
      )}
    </section>
  );
}
