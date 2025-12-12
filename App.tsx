import React, { useState, useEffect } from 'react';
import { User, onAuthStateChanged, signOut } from "firebase/auth";
import { auth, isFirebaseInitialized } from './services/firebase';
import { StorageService } from './services/storageService';
import { Auth } from './components/Auth';
import { MedicationTracker } from './components/MedicationTracker';
import { MedicalRecords } from './components/MedicalRecords';
import { EmergencySOS } from './components/EmergencySOS';
import { AIChatbot } from './components/AIChatbot';
import { SmartDiet } from './components/SmartDiet';
import { PatientProfile } from './components/PatientProfile';
import { DailyCheckIn } from './components/DailyCheckIn';
import { MonthlyReport } from './components/MonthlyReport';
import { DailyMotivation } from './components/DailyMotivation';
import { AppView } from './types';

// Mock User for Demo Mode
const DEMO_USER: any = {
  uid: 'demo_patient',
  email: 'demo@healthguard.app',
  displayName: 'Demo Patient',
  emailVerified: true,
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isFirebaseInitialized && auth) {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        if (currentUser) {
          StorageService.setUserId(currentUser.uid);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Demo Mode Handling
      const demoAuth = localStorage.getItem('healthguard_demo_auth');
      if (demoAuth === 'true') {
        setUser(DEMO_USER);
        StorageService.setUserId(DEMO_USER.uid);
      }
      setLoading(false);
    }
  }, []);

  const handleLogin = (loggedInUser: any) => {
    if (!isFirebaseInitialized) {
      localStorage.setItem('healthguard_demo_auth', 'true');
      setUser(loggedInUser);
      StorageService.setUserId(loggedInUser.uid);
    }
  };

  const handleLogout = async () => {
    try {
      if (isFirebaseInitialized && auth) {
        await signOut(auth);
      } else {
        localStorage.removeItem('healthguard_demo_auth');
        setUser(null);
      }
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="bg-gradient-to-r from-teal-600 to-teal-800 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
                <div className="absolute right-0 top-0 h-full w-1/2 bg-white/5 skew-x-12 transform origin-bottom-right"></div>
                <h1 className="text-3xl font-bold mb-2 relative z-10">Welcome Back{user.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}!</h1>
                <p className="text-teal-100 relative z-10">Your health journey continues today.</p>
                {!isFirebaseInitialized && (
                  <span className="inline-block mt-2 px-2 py-1 bg-white/20 rounded text-xs font-bold border border-white/30">
                    <i className="fas fa-flask mr-1"></i> Demo Mode
                  </span>
                )}
             </div>
             
             <DailyCheckIn onComplete={() => setCurrentView('report')} />
             
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="h-64">
                    <EmergencySOS />
                 </div>
                 {/* Placeholder for future widgets */}
             </div>
             <DailyMotivation />
          </div>
        );
      case 'meds': return <MedicationTracker />;
      case 'records': return <MedicalRecords />;
      case 'chat': return <AIChatbot />;
      case 'diet': return <SmartDiet />;
      case 'profile': return <PatientProfile />;
      case 'report': return <MonthlyReport />;
      default: return null;
    }
  };

  const NavItem = ({ view, icon, label }: { view: AppView, icon: string, label: string }) => (
    <button
      onClick={() => { setCurrentView(view); setSidebarOpen(false); }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        currentView === view 
          ? 'bg-teal-600 text-white shadow-md shadow-teal-200' 
          : 'text-slate-600 hover:bg-teal-50 hover:text-teal-700'
      }`}
    >
      <i className={`fas ${icon} w-6 text-center`}></i>
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-20 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:transform-none flex flex-col shadow-2xl lg:shadow-none ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-teal-200">
            <i className="fas fa-heartbeat text-xl"></i>
          </div>
          <span className="text-2xl font-bold text-slate-800 tracking-tight">HealthGuard</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto py-4">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-4 mb-2">Menu</div>
          <NavItem view="dashboard" icon="fa-home" label="Dashboard" />
          <NavItem view="meds" icon="fa-pills" label="Medications" />
          <NavItem view="records" icon="fa-file-medical" label="Medical Records" />
          <NavItem view="report" icon="fa-chart-pie" label="Health Analysis" />
          
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-4 mb-2 mt-6">AI Tools</div>
          <NavItem view="diet" icon="fa-carrot" label="Smart Diet" />
          <NavItem view="chat" icon="fa-robot" label="AI Assistant" />
          
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-4 mb-2 mt-6">Account</div>
          <NavItem view="profile" icon="fa-user-circle" label="My Profile" />
        </nav>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
           <div className="flex items-center gap-3 mb-4 px-2">
              <div className="w-10 h-10 rounded-full bg-teal-100 border-2 border-white shadow-sm flex items-center justify-center text-teal-700 font-bold text-lg">
                 {user.email?.[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                 <p className="text-sm font-bold text-slate-900 truncate">{user.displayName || 'Patient'}</p>
                 <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
           </div>
           <button 
             onClick={handleLogout}
             className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all text-sm font-bold shadow-sm"
           >
             <i className="fas fa-sign-out-alt"></i> Sign Out
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full w-full relative">
        {/* Mobile Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 lg:hidden flex items-center gap-4 sticky top-0 z-10">
           <button onClick={() => setSidebarOpen(true)} className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-lg text-slate-600">
             <i className="fas fa-bars"></i>
           </button>
           <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white">
               <i className="fas fa-heartbeat text-sm"></i>
             </div>
             <span className="font-bold text-slate-800">HealthGuard</span>
           </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-8">
           <div className="max-w-6xl mx-auto h-full">
              {renderContent()}
           </div>
        </main>
      </div>
    </div>
  );
}