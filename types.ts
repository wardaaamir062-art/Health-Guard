export interface Medication {
  id: string;
  name: string;
  completed: boolean;
  timestamp: number;
  time?: string; // HH:mm format
}

export interface MedicalRecord {
  id: string;
  diagnosis: string;
  date: string;
}

export enum GeminiModel {
  FLASH = 'gemini-2.5-flash',
  PRO = 'gemini-3-pro-preview',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  groundingLinks?: string[];
  image?: string; // Base64
}

export interface ParsedMedicalData {
  medications: { name: string; time?: string; frequency?: string }[];
  appointments: { doctor: string; date?: string; time?: string }[];
  conditions: string[];
  summary: string;
}

export interface PatientProfile {
  name: string;
  age: string;
  bloodType: string;
  allergies: string;
  conditions: string;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
}

export interface DailyLog {
  id: string;
  date: string; // YYYY-MM-DD
  mood: 'Great' | 'Good' | 'Okay' | 'Bad' | 'Terrible';
  medicationTaken: 'All' | 'Some' | 'None';
  dietFollowed: boolean;
  symptoms: string;
}

export type AppView = 'dashboard' | 'meds' | 'records' | 'chat' | 'diet' | 'profile' | 'report';