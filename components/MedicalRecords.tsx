import React, { useState, useEffect, useRef } from 'react';
import { StorageService } from '../services/storageService';
import { GeminiService } from '../services/geminiService';
import { MedicalRecord, ParsedMedicalData } from '../types';
import ReactMarkdown from 'react-markdown';

export const MedicalRecords: React.FC = () => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [diagnosis, setDiagnosis] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setRecords(StorageService.getRecords());

    const handlePaste = (e: ClipboardEvent) => {
      if (e.target === textareaRef.current && e.clipboardData?.files.length === 0) return;
      const items = e.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.indexOf('image') !== -1 || items[i].type.indexOf('pdf') !== -1 || items[i].type.indexOf('text/plain') !== -1) {
            const file = items[i].getAsFile();
            if (file) processFile(file);
          }
        }
      }
    };
    
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const saveRecord = () => {
    if (!diagnosis.trim()) return;
    const updated = StorageService.saveRecord(diagnosis);
    setRecords(updated);
    setDiagnosis('');
  };

  const handleSmartImport = (data: ParsedMedicalData) => {
    let importLog = "\n\n--- Auto-Import Summary ---";
    
    // 1. Add Medications
    if (data.medications && data.medications.length > 0) {
      importLog += `\n✅ Added ${data.medications.length} Medications to Tracker.`;
      data.medications.forEach(med => {
        // Use default 09:00 if no time provided
        StorageService.saveMedication(med.name, med.time || '09:00');
      });
    }

    // 2. Add Appointments (as reminders in Med Tracker)
    if (data.appointments && data.appointments.length > 0) {
      importLog += `\n✅ Added ${data.appointments.length} Appointments to Tracker.`;
      data.appointments.forEach(appt => {
        const name = `📅 APPT: ${appt.doctor} (${appt.date || 'Upcoming'})`;
        StorageService.saveMedication(name, appt.time || '09:00');
      });
    }

    // 3. Append Conditions/Summary
    if (data.conditions && data.conditions.length > 0) {
       importLog += `\nFound Conditions: ${data.conditions.join(', ')}`;
    }
    
    const fullText = (data.summary || "") + importLog;
    setDiagnosis(prev => (prev ? prev + '\n\n' + fullText : fullText));
    
    // Force refresh if user navigates to meds immediately (though state is local there, LocalStorage is sync)
    alert(`Smart Import Complete!\nAdded ${data.medications?.length || 0} meds and ${data.appointments?.length || 0} appointments.`);
  };

  const processFile = async (file: File) => {
    if (file.size > 4 * 1024 * 1024) {
       alert("File is too large. Please use files under 4MB.");
       return;
    }

    setIsAnalyzing(true);
    const reader = new FileReader();

    const processContent = async (text?: string, base64?: string, mimeType?: string) => {
       const result = await GeminiService.parseDocument({ text, base64, mimeType });
       if (result) {
         handleSmartImport(result);
       } else {
         alert("Could not extract structured data.");
       }
       setIsAnalyzing(false);
    };

    if (file.type === 'text/plain') {
        reader.onload = async () => processContent(reader.result as string, undefined, undefined);
        reader.readAsText(file);
    } else {
        reader.onloadend = async () => {
          const base64String = reader.result as string;
          const parts = base64String.split(';');
          const mimeType = parts[0].split(':')[1];
          const data = parts[1].split(',')[1];
          await processContent(undefined, data, mimeType);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const insertFormat = (format: 'bold' | 'italic' | 'list') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const previousText = textarea.value;
    const selected = previousText.substring(start, end);

    let formatted = '';
    switch(format) {
        case 'bold': formatted = `**${selected || 'bold text'}**`; break;
        case 'italic': formatted = `*${selected || 'italic text'}*`; break;
        case 'list': formatted = `\n- ${selected || 'list item'}`; break;
    }

    const newText = previousText.substring(0, start) + formatted + previousText.substring(end);
    setDiagnosis(newText);
    
    setTimeout(() => {
        textarea.focus();
        const newCursorPos = start + formatted.length;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full overflow-y-auto">
      <h2 className="text-2xl font-bold text-teal-800 mb-4 flex items-center gap-2">
        <i className="fas fa-file-medical"></i> Medical Records
      </h2>

      <div className="mb-6 space-y-4">
        {/* Upload/Paste Zone */}
        <div className="border-2 border-dashed border-teal-200 bg-teal-50/50 rounded-lg p-6 text-center hover:bg-teal-50 transition relative group">
          <input
            type="file"
            accept="image/*,application/pdf,text/plain"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          {isAnalyzing ? (
            <div className="text-teal-600 flex flex-col items-center animate-pulse">
              <i className="fas fa-brain text-4xl mb-2"></i>
              <span className="font-medium">AI is reading & organizing data...</span>
            </div>
          ) : (
            <div className="text-slate-500 pointer-events-none">
              <i className="fas fa-magic text-3xl mb-2 text-teal-500 group-hover:scale-110 transition-transform"></i>
              <p className="font-bold text-teal-800">Smart Import</p>
              <p className="text-sm">Upload a prescription, report, or text.</p>
              <p className="text-xs mt-1 text-slate-400">AI will extract meds & appointments automatically.</p>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-2">Diagnosis / Findings</label>
          
          <div className="border border-slate-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-teal-500 transition-all shadow-sm">
            <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex gap-1">
                <button onClick={() => insertFormat('bold')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><i className="fas fa-bold"></i></button>
                <button onClick={() => insertFormat('italic')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><i className="fas fa-italic"></i></button>
                <div className="w-px bg-slate-300 mx-1"></div>
                <button onClick={() => insertFormat('list')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><i className="fas fa-list-ul"></i></button>
            </div>

            <textarea
                ref={textareaRef}
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Type your medical notes here..."
                className="w-full p-4 focus:outline-none h-64 resize-none block text-gray-900 bg-white text-lg font-medium leading-relaxed"
            ></textarea>

            <div className="bg-slate-50 border-t border-slate-100 px-3 py-1 text-right">
                <span className={`text-xs ${diagnosis.length > 5000 ? 'text-red-500' : 'text-slate-400'}`}>
                    {diagnosis.length} characters
                </span>
            </div>
          </div>

          <button 
            onClick={saveRecord}
            className="mt-3 w-full bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition font-medium shadow-sm"
          >
            Save Record
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-slate-700 border-b border-slate-100 pb-2">History</h3>
        {records.length === 0 && (
          <p className="text-slate-400 text-sm">No records found.</p>
        )}
        {records.map((record) => (
          <div key={record.id} className="p-4 bg-slate-50 rounded-lg border border-slate-100 shadow-sm">
            <div className="prose prose-sm prose-teal max-w-none text-slate-800">
                <ReactMarkdown>{record.diagnosis}</ReactMarkdown>
            </div>
            <p className="text-xs text-slate-400 mt-2 border-t border-slate-200 pt-2">
              Recorded on {new Date(record.date).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};