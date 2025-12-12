import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db, isFirebaseInitialized } from '../services/firebase';
import { StorageService } from '../services/storageService';

interface AuthProps {
  onLogin: (user: any) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // Only for register
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isFirebaseInitialized && auth && db) {
        // REAL FIREBASE MODE
        if (isLogin) {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          StorageService.setUserId(userCredential.user.uid);
          onLogin(userCredential.user);
        } else {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          const user = userCredential.user;

          await setDoc(doc(db, "users", user.uid), {
            email: user.email,
            name: name,
            createdAt: new Date().toISOString()
          });

          StorageService.setUserId(user.uid);
          StorageService.saveProfile({
            name: name,
            age: '',
            bloodType: '',
            allergies: '',
            conditions: '',
            emergencyContact: { name: '', phone: '', relation: '' }
          });

          onLogin(user);
        }
      } else {
        // DEMO MODE (Fallback)
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay
        
        const demoUser = {
          uid: 'demo_patient',
          email: email || 'demo@healthguard.app',
          displayName: name || 'Demo Patient',
          emailVerified: true
        };
        
        StorageService.setUserId(demoUser.uid);
        
        // Init profile for demo if registering
        if (!isLogin) {
          StorageService.saveProfile({
            name: name || 'Demo User',
            age: '30',
            bloodType: 'O+',
            allergies: 'None',
            conditions: 'Healthy',
            emergencyContact: { name: 'Dr. Smith', phone: '555-0199', relation: 'Doctor' }
          });
        }
        
        onLogin(demoUser);
      }
    } catch (err: any) {
      console.error(err);
      let msg = "Authentication failed.";
      if (err.code === 'auth/invalid-credential') msg = "Invalid email or password.";
      if (err.code === 'auth/email-already-in-use') msg = "Email already in use.";
      if (err.code === 'auth/weak-password') msg = "Password should be at least 6 characters.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-600 to-teal-900 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4 text-teal-600 shadow-inner">
            <i className="fas fa-heartbeat text-3xl"></i>
          </div>
          <h1 className="text-3xl font-bold text-slate-800">HealthGuard</h1>
          <p className="text-slate-500 mt-2">
            {isLogin ? "Welcome back! Access your health data." : "Create your personal health account."}
          </p>
          {!isFirebaseInitialized && (
            <div className="mt-2 text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded inline-block border border-amber-200">
               <i className="fas fa-info-circle"></i> Demo Mode Active (No Database)
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r">
            <p className="text-red-700 text-sm flex items-center gap-2">
              <i className="fas fa-exclamation-circle"></i> {error}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <i className="fas fa-user absolute left-3 top-3.5 text-slate-400"></i>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none transition bg-white text-slate-900 font-medium"
                  placeholder="John Doe"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <i className="fas fa-envelope absolute left-3 top-3.5 text-slate-400"></i>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none transition bg-white text-slate-900 font-medium"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <i className="fas fa-lock absolute left-3 top-3.5 text-slate-400"></i>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none transition bg-white text-slate-900 font-medium"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition transform active:scale-95 flex items-center justify-center gap-2"
          >
            {loading ? (
              <i className="fas fa-circle-notch fa-spin"></i>
            ) : (
              <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-500 text-sm">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-teal-600 font-bold ml-1 hover:underline focus:outline-none"
            >
              {isLogin ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>
        
        <div className="mt-8 pt-6 border-t border-slate-100 text-center text-xs text-slate-400">
           <p>
             {isFirebaseInitialized 
               ? "Secure Authentication provided by Firebase" 
               : "Running in offline Demo Mode"}
           </p>
        </div>
      </div>
    </div>
  );
};