import { Medication, MedicalRecord, PatientProfile, DailyLog } from '../types';

// Default to demo, but allow updating via Auth
let CURRENT_USER_ID = 'demo_patient';

const getKeys = () => ({
  MEDS: `healthguard_meds_${CURRENT_USER_ID}`,
  RECORDS: `healthguard_records_${CURRENT_USER_ID}`,
  PROFILE: `healthguard_profile_${CURRENT_USER_ID}`,
  LOGS: `healthguard_logs_${CURRENT_USER_ID}`,
  QUOTE: `healthguard_quote_${CURRENT_USER_ID}`,
});

export const StorageService = {
  // Call this when user logs in
  setUserId: (uid: string) => {
    CURRENT_USER_ID = uid;
  },

  getCurrentUserId: () => CURRENT_USER_ID,

  getMedications: (): Medication[] => {
    const data = localStorage.getItem(getKeys().MEDS);
    return data ? JSON.parse(data) : [];
  },

  saveMedication: (name: string, time?: string): Medication[] => {
    const meds = StorageService.getMedications();
    const newMed: Medication = {
      id: Date.now().toString(),
      name,
      completed: false,
      timestamp: Date.now(),
      time: time || undefined,
    };
    const updated = [newMed, ...meds];
    localStorage.setItem(getKeys().MEDS, JSON.stringify(updated));
    return updated;
  },

  toggleMedication: (id: string): Medication[] => {
    const meds = StorageService.getMedications();
    const updated = meds.map(med => 
      med.id === id ? { ...med, completed: !med.completed } : med
    );
    localStorage.setItem(getKeys().MEDS, JSON.stringify(updated));
    return updated;
  },

  updateMedication: (id: string, name: string, time?: string): Medication[] => {
    const meds = StorageService.getMedications();
    const updated = meds.map(med => 
      med.id === id ? { ...med, name, time: time || undefined } : med
    );
    localStorage.setItem(getKeys().MEDS, JSON.stringify(updated));
    return updated;
  },

  deleteMedication: (id: string): Medication[] => {
    const meds = StorageService.getMedications();
    const updated = meds.filter(med => med.id !== id);
    localStorage.setItem(getKeys().MEDS, JSON.stringify(updated));
    return updated;
  },

  getRecords: (): MedicalRecord[] => {
    const data = localStorage.getItem(getKeys().RECORDS);
    return data ? JSON.parse(data) : [];
  },

  saveRecord: (diagnosis: string): MedicalRecord[] => {
    const records = StorageService.getRecords();
    const newRecord: MedicalRecord = {
      id: Date.now().toString(),
      diagnosis,
      date: new Date().toISOString(),
    };
    const updated = [newRecord, ...records];
    localStorage.setItem(getKeys().RECORDS, JSON.stringify(updated));
    return updated;
  },
  
  getLatestDiagnosis: (): string => {
    const records = StorageService.getRecords();
    return records.length > 0 ? records[0].diagnosis : "No recorded diagnosis";
  },

  getProfile: (): PatientProfile => {
    const data = localStorage.getItem(getKeys().PROFILE);
    return data ? JSON.parse(data) : {
      name: '',
      age: '',
      bloodType: '',
      allergies: '',
      conditions: '',
      emergencyContact: {
        name: '',
        phone: '',
        relation: ''
      }
    };
  },

  saveProfile: (profile: PatientProfile): PatientProfile => {
    localStorage.setItem(getKeys().PROFILE, JSON.stringify(profile));
    return profile;
  },

  getDailyLogs: (): DailyLog[] => {
    const data = localStorage.getItem(getKeys().LOGS);
    if (data) return JSON.parse(data);

    // MOCK DATA GENERATION for MVP Visualization (Only generate if empty)
    const mockLogs: DailyLog[] = [];
    const moods = ['Great', 'Good', 'Okay', 'Bad', 'Terrible'] as const;
    const medStatus = ['All', 'All', 'All', 'Some', 'None'] as const;
    
    for (let i = 1; i < 15; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        
        const mood = moods[Math.floor(Math.random() * moods.length)];
        const meds = medStatus[Math.floor(Math.random() * medStatus.length)];
        const diet = Math.random() > 0.3;
        
        mockLogs.push({
            id: dateStr,
            date: dateStr,
            mood: mood,
            medicationTaken: meds,
            dietFollowed: diet,
            symptoms: mood === 'Bad' || mood === 'Terrible' ? 'Headache, Fatigue' : 'None'
        });
    }
    return mockLogs;
  },

  saveDailyLog: (log: DailyLog): DailyLog[] => {
    const logs = StorageService.getDailyLogs();
    const filtered = logs.filter(l => l.date !== log.date);
    const updated = [log, ...filtered].sort((a, b) => b.date.localeCompare(a.date));
    localStorage.setItem(getKeys().LOGS, JSON.stringify(updated));
    return updated;
  },

  hasLoggedToday: (): boolean => {
      const logs = StorageService.getDailyLogs();
      const today = new Date().toISOString().split('T')[0];
      return logs.some(l => l.date === today);
  },

  getDailyQuote: (): { date: string, text: string } | null => {
    const data = localStorage.getItem(getKeys().QUOTE);
    return data ? JSON.parse(data) : null;
  },

  saveDailyQuote: (text: string) => {
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(getKeys().QUOTE, JSON.stringify({ date: today, text }));
  }
};