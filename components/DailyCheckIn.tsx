import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { DailyLog } from '../types';

export const DailyCheckIn: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [mood, setMood] = useState<DailyLog['mood']>('Good');
  const [meds, setMeds] = useState<DailyLog['medicationTaken']>('All');
  const [diet, setDiet] = useState<boolean>(true);
  const [symptoms, setSymptoms] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (StorageService.hasLoggedToday()) {
        setSubmitted(true);
    }
  }, []);

  const handleSubmit = () => {
    const log: DailyLog = {
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        mood,
        medicationTaken: meds,
        dietFollowed: diet,
        symptoms: symptoms || 'None'
    };
    StorageService.saveDailyLog(log);
    setSubmitted(true);
    onComplete();
  };

  if (submitted) {
      return (
          <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl p-6 text-white shadow-lg flex items-center justify-between">
              <div>
                  <h3 className="font-bold text-lg"><i className="fas fa-check-circle mr-2"></i> Daily Check-in Complete</h3>
                  <p className="text-teal-100 text-sm">Great job tracking your health today!</p>
              </div>
              <div className="text-4xl opacity-30">
                  <i className="fas fa-calendar-check"></i>
              </div>
          </div>
      );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-clipboard-check text-teal-600"></i> Daily Check-in
      </h3>
      
      <div className="space-y-4">
          {/* Mood Selector */}
          <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">How are you feeling?</label>
              <div className="flex justify-between gap-1">
                  {(['Great', 'Good', 'Okay', 'Bad', 'Terrible'] as const).map(m => (
                      <button
                          key={m}
                          onClick={() => setMood(m)}
                          className={`flex-1 py-2 rounded-lg text-xl transition hover:scale-105 border ${mood === m ? 'bg-teal-100 border-teal-500 ring-2 ring-teal-500' : 'bg-white border-slate-200 grayscale hover:grayscale-0'}`}
                          title={m}
                      >
                          {m === 'Great' ? '🤩' : m === 'Good' ? '🙂' : m === 'Okay' ? '😐' : m === 'Bad' ? '🙁' : '😫'}
                      </button>
                  ))}
              </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
              {/* Meds */}
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Medications Taken?</label>
                  <select 
                      value={meds} 
                      onChange={(e) => setMeds(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 font-medium"
                  >
                      <option value="All">All ✅</option>
                      <option value="Some">Some ⚠️</option>
                      <option value="None">None ❌</option>
                  </select>
              </div>
              
              {/* Diet */}
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Followed Diet?</label>
                  <div className="flex gap-2">
                      <button 
                          onClick={() => setDiet(true)}
                          className={`flex-1 py-2 rounded-lg font-medium border ${diet ? 'bg-green-100 border-green-300 text-green-800' : 'bg-white border-slate-200 text-slate-400'}`}
                      >
                          Yes
                      </button>
                      <button 
                          onClick={() => setDiet(false)}
                          className={`flex-1 py-2 rounded-lg font-medium border ${!diet ? 'bg-red-100 border-red-300 text-red-800' : 'bg-white border-slate-200 text-slate-400'}`}
                      >
                          No
                      </button>
                  </div>
              </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Symptoms / Notes (Optional)</label>
             <input 
                type="text" 
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="e.g., Headache, low energy..."
                className="w-full p-4 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-900 placeholder-slate-400 font-medium text-lg"
             />
          </div>

          <button 
              onClick={handleSubmit}
              className="w-full bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition font-medium"
          >
              Save Daily Log
          </button>
      </div>
    </div>
  );
};