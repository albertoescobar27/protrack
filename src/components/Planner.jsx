import React from 'react';

const START_HOUR = 6; // 6:00 AM
const END_HOUR = 22; // 10:00 PM

export default function Planner({ planner, setPlanner }) {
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

  return (
    <section className="p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight">Planificador Semanal</h2>
          <p className="text-slate-500 mt-1">Bloquea horas para tus objetivos (6:00 AM - 10:00 PM).</p>
        </header>

        <div className="glass-panel p-6 mb-6 flex justify-between items-center">
          <h3 className="text-lg font-medium">Horas Semanales Planificadas:</h3>
          <div className="text-3xl font-bold text-accent"><span>{totalHours}</span> h</div>
        </div>

        <div className="glass-panel overflow-hidden">
          <div className="grid grid-cols-8 gap-px bg-slate-200 border-b border-slate-200">
            <div className="bg-slate-50 p-3 text-center text-sm font-semibold text-slate-500">Hora</div>
            <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700">Lunes</div>
            <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700">Martes</div>
            <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700">Miércoles</div>
            <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700">Jueves</div>
            <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700">Viernes</div>
            <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700">Sábado</div>
            <div className="bg-white p-3 text-center text-sm font-semibold text-slate-700">Domingo</div>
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
                    
                    return (
                      <div
                        key={day}
                        onClick={() => toggleCell(cellId)}
                        className={`bg-white p-2 min-h-[40px] cursor-pointer transition-smooth border border-transparent hover:border-slate-300 ${
                          isBlocked ? 'bg-accent/20 border-accent/30' : ''
                        }`}
                      >
                        {isBlocked && (
                          <div className="w-full h-full bg-accent rounded-sm opacity-80"></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
