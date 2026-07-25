import React, { useState } from 'react';

export default function TaskTemplates({ taskTemplates, setTaskTemplates }) {
  const [newTemplate, setNewTemplate] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingText, setEditingText] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const text = newTemplate.trim();
    if (!text) return;
    
    if (taskTemplates.includes(text)) {
      alert('Esta plantilla ya existe.');
      return;
    }

    setTaskTemplates([...taskTemplates, text]);
    setNewTemplate('');
  };

  const handleDelete = (index) => {
    const updated = [...taskTemplates];
    updated.splice(index, 1);
    setTaskTemplates(updated);
  };

  const startEdit = (index, text) => {
    setEditingIndex(index);
    setEditingText(text);
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditingText('');
  };

  const saveEdit = (index) => {
    const text = editingText.trim();
    if (!text) return;

    // Check if new text already exists elsewhere
    const exists = taskTemplates.findIndex((t, i) => i !== index && t === text);
    if (exists !== -1) {
      alert('Ya existe una plantilla con ese nombre.');
      return;
    }

    const updated = [...taskTemplates];
    updated[index] = text;
    setTaskTemplates(updated);
    setEditingIndex(null);
    setEditingText('');
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto h-full flex flex-col animation-fade-in">
      <div className="mb-6 md:mb-8">
        <h2 className="text-xl md:text-3xl font-extrabold text-text-dark tracking-tight mb-2">Plantillas de Tareas</h2>
        <p className="text-slate-500 text-sm md:text-lg">Gestiona las tareas pre-guardadas que aparecen al añadir tareas en tu calendario.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
        <div className="p-4 md:p-6 border-b border-slate-100 bg-slate-50/50">
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3 w-full">
            <input
              type="text"
              placeholder="Nueva plantilla de tarea..."
              value={newTemplate}
              onChange={(e) => setNewTemplate(e.target.value)}
              className="w-full sm:flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-smooth shadow-sm"
            />
            <button 
              type="submit"
              className="bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-smooth flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Añadir
            </button>
          </form>
        </div>

        <div className="p-4 md:p-6 flex-1 overflow-y-auto no-scrollbar">
          {taskTemplates.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center justify-center h-full">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-slate-500 font-medium text-lg">No tienes plantillas guardadas.</p>
              <p className="text-slate-400 text-sm mt-1">Añade una arriba para usarla rápidamente después.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {taskTemplates.map((template, index) => (
                <div key={index} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm hover:shadow-md transition-smooth flex flex-col gap-3 group">
                  {editingIndex === index ? (
                    <div className="flex flex-col gap-3 w-full">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-smooth"
                        autoFocus
                      />
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={cancelEdit}
                          className="px-3 py-1.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-smooth"
                        >
                          Cancelar
                        </button>
                        <button 
                          onClick={() => saveEdit(index)}
                          className="px-3 py-1.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-smooth"
                        >
                          Guardar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between w-full h-full gap-3">
                      <p className="text-slate-700 font-medium text-base break-words flex-1 mt-0.5">{template}</p>
                      <div className="flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => startEdit(index, template)}
                          className="p-1.5 text-slate-400 hover:text-accent hover:bg-blue-50 rounded-lg transition-smooth"
                          title="Editar"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => handleDelete(index)}
                          className="p-1.5 text-slate-400 hover:text-danger hover:bg-red-50 rounded-lg transition-smooth"
                          title="Eliminar"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
