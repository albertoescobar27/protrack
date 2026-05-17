import { Storage } from './storage.js';

const START_HOUR = 6; // 6:00 AM
const END_HOUR = 22; // 10:00 PM (inclusive)

export function initPlanner() {
  renderPlanner();
  updateTotalHours();
}

function renderPlanner() {
  const grid = document.getElementById('planner-grid');
  grid.innerHTML = '';
  
  const blockedCells = Storage.getPlanner();

  for (let hour = START_HOUR; hour <= END_HOUR; hour++) {
    const row = document.createElement('div');
    row.className = 'grid grid-cols-8 gap-px border-b border-slate-200 shrink-0';
    
    // Time label
    const timeLabel = document.createElement('div');
    timeLabel.className = 'bg-slate-50 p-2 text-xs font-medium text-slate-500 text-center flex items-center justify-center';
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    timeLabel.textContent = `${displayHour}:00 ${ampm}`;
    row.appendChild(timeLabel);

    // 7 days
    for (let day = 0; day < 7; day++) {
      const cellId = `${day}-${hour}`;
      const isBlocked = blockedCells.includes(cellId);
      
      const cell = document.createElement('div');
      cell.className = `bg-white p-2 min-h-[40px] cursor-pointer transition-smooth border border-transparent hover:border-slate-300 ${isBlocked ? 'bg-accent/20 border-accent/30' : ''}`;
      
      if (isBlocked) {
        const indicator = document.createElement('div');
        indicator.className = 'w-full h-full bg-accent rounded-sm opacity-80';
        cell.appendChild(indicator);
      }

      cell.onclick = () => toggleCell(cellId);
      row.appendChild(cell);
    }
    
    grid.appendChild(row);
  }
}

function toggleCell(cellId) {
  let blockedCells = Storage.getPlanner();
  
  if (blockedCells.includes(cellId)) {
    blockedCells = blockedCells.filter(id => id !== cellId);
  } else {
    blockedCells.push(cellId);
  }
  
  Storage.savePlanner(blockedCells);
  renderPlanner();
  updateTotalHours();
}

function updateTotalHours() {
  const blockedCells = Storage.getPlanner();
  // Each block is 1 hour
  const total = blockedCells.length;
  document.getElementById('total-hours').textContent = total;
}
