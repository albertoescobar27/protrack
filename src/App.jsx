import React, { useState } from 'react';
import { useStorage } from './hooks/useStorage';
import Diario from './components/Diario';
import Sidebar from './components/Sidebar';
import Calendar from './components/Calendar';
import Planner from './components/Planner';
import Goals from './components/Goals';
import Dashboard from './components/Dashboard';
import TaskTemplates from './components/TaskTemplates';

export default function App() {
  const [activeSection, setActiveSection] = useState('diario');
  const { tasks, setTasks, goals, setGoals, planner, setPlanner, taskTemplates, setTaskTemplates } = useStorage();

  return (
    <div className="flex h-screen overflow-hidden text-slate-800">
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      
      <main className="flex-1 overflow-y-auto no-scrollbar relative bg-slate-50">
        <div style={{ display: activeSection === 'diario' ? 'block' : 'none' }} className="h-full">
          <Diario tasks={tasks} setTasks={setTasks} goals={goals} taskTemplates={taskTemplates} />
        </div>
        
        <div style={{ display: activeSection === 'calendar' ? 'block' : 'none' }}>
          <Calendar tasks={tasks} setTasks={setTasks} goals={goals} taskTemplates={taskTemplates} />
        </div>
        
        <div style={{ display: activeSection === 'planner' ? 'block' : 'none' }}>
          <Planner planner={planner} setPlanner={setPlanner} tasks={tasks} />
        </div>
        
        <div style={{ display: activeSection === 'goals' ? 'block' : 'none' }}>
          <Goals goals={goals} setGoals={setGoals} tasks={tasks} setTasks={setTasks} taskTemplates={taskTemplates} setTaskTemplates={setTaskTemplates} />
        </div>
        
        <div style={{ display: activeSection === 'dashboard' ? 'block' : 'none' }}>
          <Dashboard tasks={tasks} goals={goals} />
        </div>
        
        <div style={{ display: activeSection === 'templates' ? 'block' : 'none' }} className="h-full">
          <TaskTemplates taskTemplates={taskTemplates} setTaskTemplates={setTaskTemplates} />
        </div>
      </main>
    </div>
  );
}
