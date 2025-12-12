import React, { useState, useEffect, useRef } from 'react';
import { StorageService } from '../services/storageService';
import { Medication } from '../types';

export const MedicationTracker: React.FC = () => {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [input, setInput] = useState('');
  const [timeInput, setTimeInput] = useState('');
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const lastCheckedRef = useRef<string>('');

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editTime, setEditTime] = useState('');

  useEffect(() => {
    setMeds(StorageService.getMedications());
    
    // Check permission status on mount
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }

    // Check for reminders every 10 seconds to catch the minute change accurately
    const interval = setInterval(checkReminders, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkReminders = () => {
    if (Notification.permission !== 'granted') return;

    const now = new Date();
    const currentHours = now.getHours().toString().padStart(2, '0');
    const currentMinutes = now.getMinutes().toString().padStart(2, '0');
    const currentTimeString = `${currentHours}:${currentMinutes}`;

    // Prevent duplicate notifications in the same minute
    if (currentTimeString === lastCheckedRef.current) return;
    lastCheckedRef.current = currentTimeString;

    // Refresh state from storage to ensure we have the latest completion status
    const currentMeds = StorageService.getMedications();

    currentMeds.forEach(med => {
      if (!med.completed && med.time === currentTimeString) {
        new Notification('HealthGuard Reminder', {
          body: `It's time to take your medication: ${med.name}`,
          icon: 'https://cdn-icons-png.flaticon.com/512/883/883360.png' // Generic pill icon
        });
      }
    });
  };

  const addMed = () => {
    if (!input.trim()) return;
    const updated = StorageService.saveMedication(input, timeInput);
    setMeds(updated);
    setInput('');
    setTimeInput('');
  };

  const toggleMed = (id: string) => {
    if (editingId === id) return; // Prevent toggle while editing
    const updated = StorageService.toggleMedication(id);
    setMeds(updated);
  };

  const deleteMed = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Delete this medication?")) {
      const updated = StorageService.deleteMedication(id);
      setMeds(updated);
    }
  };

  const startEditing = (med: Medication, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(med.id);
    setEditName(med.name);
    setEditTime(med.time || '');
  };

  const saveEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editName.trim()) return;
    const updated = StorageService.updateMedication(editingId!, editName, editTime);
    setMeds(updated);
    setEditingId(null);
  };

  const cancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const requestPermission = () => {
    Notification.requestPermission().then(setPermission);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-2xl font-bold text-teal-800 flex items-center gap-2">
          <i className="fas fa-pills"></i> Medication Tracker
        </h2>
        {permission !== 'granted' && 'Notification' in window && (
           <button 
             onClick={requestPermission}
             className="text-xs bg-teal-50 text-teal-600 px-3 py-1 rounded-full border border-teal-100 hover:bg-teal-100 transition"
           >
             Enable Reminders
           </button>
        )}
      </div>
      
      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Medication name..."
          className="flex-[2] p-4 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-900 text-lg font-medium bg-white placeholder-slate-400"
          onKeyDown={(e) => e.key === 'Enter' && addMed()}
        />
        <input
          type="time"
          value={timeInput}
          onChange={(e) => setTimeInput(e.target.value)}
          className="flex-1 p-4 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-900 bg-white"
        />
        <button 
          onClick={addMed}
          className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition font-medium"
        >
          Add
        </button>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto pr-1">
        {meds.length === 0 && (
          <div className="text-center py-8">
             <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-3 text-teal-200">
               <i className="fas fa-prescription-bottle-alt text-2xl"></i>
             </div>
             <p className="text-slate-400">No medications added yet.</p>
          </div>
        )}
        {meds.map((med) => (
          <div 
            key={med.id}
            onClick={() => toggleMed(med.id)}
            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition border group ${
              med.completed 
                ? 'bg-teal-50 border-teal-200' 
                : 'bg-white border-slate-200 hover:border-teal-300 hover:shadow-sm'
            }`}
          >
            {editingId === med.id ? (
               // Editing Mode
               <div className="flex items-center gap-2 w-full" onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="text" 
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-[2] p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white"
                  />
                  <input 
                    type="time" 
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="flex-1 p-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white"
                  />
                  <button onClick={saveEdit} className="p-2 text-teal-600 hover:bg-teal-50 rounded"><i className="fas fa-check"></i></button>
                  <button onClick={cancelEdit} className="p-2 text-red-500 hover:bg-red-50 rounded"><i className="fas fa-times"></i></button>
               </div>
            ) : (
               // View Mode
               <>
                <div className="flex items-center gap-4">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    med.completed ? 'bg-teal-500 border-teal-500' : 'border-slate-300 group-hover:border-teal-400'
                  }`}>
                    {med.completed && <i className="fas fa-check text-white text-xs"></i>}
                  </div>
                  <div>
                    <span className={`text-lg font-medium block ${med.completed ? 'text-teal-700 line-through opacity-70' : 'text-slate-700'}`}>
                      {med.name}
                    </span>
                    {med.time && (
                      <span className={`text-xs flex items-center gap-1 ${med.completed ? 'text-teal-600/60' : 'text-teal-600'}`}>
                        <i className="far fa-clock"></i> {med.time}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => startEditing(med, e)}
                    className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded transition"
                    title="Edit"
                  >
                    <i className="fas fa-pencil-alt"></i>
                  </button>
                  <button 
                    onClick={(e) => deleteMed(med.id, e)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                    title="Delete"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
               </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};