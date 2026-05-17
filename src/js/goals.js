import { Storage } from './storage.js';

export function initGoals() {
  renderGoals();
  setupEventListeners();
}

export function getGoalsForSelect() {
  const goals = Storage.getGoals();
  return goals.map(g => `<option value="${g.id}">${g.title}</option>`).join('');
}

function renderGoals() {
  const container = document.getElementById('goals-container');
  container.innerHTML = '';
  
  const goals = Storage.getGoals();
  
  if (goals.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-12 text-center border-2 border-dashed border-slate-200 rounded-xl">
        <p class="text-slate-400 font-medium">No has definido ningún objetivo aún.</p>
      </div>
    `;
    return;
  }

  goals.forEach(goal => {
    const card = document.createElement('div');
    card.className = 'glass-panel p-6 relative group transition-smooth hover:shadow-md';
    
    // Simple colored left border indicator
    const border = document.createElement('div');
    border.className = 'absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-l-xl';
    card.appendChild(border);

    const header = document.createElement('div');
    header.className = 'flex justify-between items-start mb-4';
    
    const title = document.createElement('h3');
    title.className = 'text-lg font-bold text-text-dark';
    title.textContent = goal.title;
    header.appendChild(title);
    
    const actions = document.createElement('div');
    actions.className = 'opacity-0 group-hover:opacity-100 transition-smooth flex gap-2';
    
    const editBtn = document.createElement('button');
    editBtn.innerHTML = '✏️';
    editBtn.className = 'text-xs opacity-70 hover:opacity-100';
    editBtn.onclick = () => editGoal(goal.id);
    
    const delBtn = document.createElement('button');
    delBtn.innerHTML = '🗑️';
    delBtn.className = 'text-xs opacity-70 hover:opacity-100';
    delBtn.onclick = () => deleteGoal(goal.id);
    
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    header.appendChild(actions);
    
    card.appendChild(header);

    // Calculate linked tasks info
    const allTasks = Storage.getTasks();
    let totalLinked = 0;
    let completedLinked = 0;
    
    Object.values(allTasks).forEach(dayTasks => {
      dayTasks.forEach(t => {
        if (t.goalId === goal.id) {
          totalLinked++;
          if (t.completed === true) completedLinked++;
        }
      });
    });

    const stats = document.createElement('div');
    stats.className = 'text-sm text-slate-500 flex items-center gap-2';
    stats.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      <span>${completedLinked} / ${totalLinked} tareas completadas</span>
    `;
    card.appendChild(stats);

    container.appendChild(card);
  });
}

function setupEventListeners() {
  const btnNew = document.getElementById('btn-new-goal');
  btnNew.addEventListener('click', () => {
    const title = prompt('Introduce el nombre del nuevo objetivo:');
    if (title && title.trim()) {
      const goals = Storage.getGoals();
      goals.push({
        id: Date.now().toString(),
        title: title.trim()
      });
      Storage.saveGoals(goals);
      renderGoals();
    }
  });
}

function editGoal(id) {
  const goals = Storage.getGoals();
  const goal = goals.find(g => g.id === id);
  if (!goal) return;
  
  const newTitle = prompt('Editar nombre del objetivo:', goal.title);
  if (newTitle && newTitle.trim()) {
    goal.title = newTitle.trim();
    Storage.saveGoals(goals);
    renderGoals();
  }
}

function deleteGoal(id) {
  if (confirm('¿Estás seguro de eliminar este objetivo?')) {
    let goals = Storage.getGoals();
    goals = goals.filter(g => g.id !== id);
    Storage.saveGoals(goals);
    
    // Also remove link from tasks
    const tasks = Storage.getTasks();
    let updated = false;
    for (const date in tasks) {
      tasks[date] = tasks[date].map(t => {
        if (t.goalId === id) {
          updated = true;
          return { ...t, goalId: null };
        }
        return t;
      });
    }
    if (updated) Storage.saveTasks(tasks);
    
    renderGoals();
  }
}
