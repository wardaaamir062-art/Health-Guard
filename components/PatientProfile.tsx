import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { PatientProfile as ProfileType } from '../types';

export const PatientProfile: React.FC = () => {
  const [profile, setProfile] = useState<ProfileType>({
    name: '', age: '', bloodType: '', allergies: '', conditions: '',
    emergencyContact: { name: '', phone: '', relation: '' }
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setProfile(StorageService.getProfile());
  }, []);

  const handleChange = (field: keyof ProfileType, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleContactChange = (field: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      emergencyContact: { ...prev.emergencyContact, [field]: value }
    }));
  };

  const save = () => {
    StorageService.saveProfile(profile);
    setIsEditing(false);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-teal-800 flex items-center gap-2">
          <i className="fas fa-id-card-clip"></i> Patient Profile
        </h2>
        <button
          onClick={() => isEditing ? save() : setIsEditing(true)}
          className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
            isEditing 
              ? 'bg-teal-600 text-white hover:bg-teal-700' 
              : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
          }`}
        >
          <i className={`fas ${isEditing ? 'fa-save' : 'fa-pen'}`}></i>
          {isEditing ? 'Save Profile' : 'Edit'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: ID Card Style */}
        <div className="flex-1 space-y-6">
          <div className="bg-gradient-to-br from-teal-800 to-teal-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-10">
               <i className="fas fa-heartbeat text-9xl"></i>
             </div>
             
             <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start">
               <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl border-2 border-white/30">
                 <i className="fas fa-user"></i>
               </div>
               
               <div className="flex-1 w-full">
                 {isEditing ? (
                   <div className="space-y-3">
                     <input 
                       className="w-full bg-white border border-teal-200 rounded px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-300 shadow-sm font-medium"
                       placeholder="Full Name"
                       value={profile.name}
                       onChange={(e) => handleChange('name', e.target.value)}
                     />
                     <div className="flex gap-3">
                       <input 
                         className="w-1/3 bg-white border border-teal-200 rounded px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-300 shadow-sm font-medium"
                         placeholder="Age"
                         value={profile.age}
                         onChange={(e) => handleChange('age', e.target.value)}
                       />
                     </div>
                   </div>
                 ) : (
                   <div>
                     <h3 className="text-2xl font-bold">{profile.name || 'Patient Name'}</h3>
                     <p className="text-teal-100">Age: {profile.age || '--'} years</p>
                     <div className="mt-4 flex gap-3">
                       <span className="bg-white/20 px-3 py-1 rounded-full text-sm backdrop-blur-sm border border-white/10">
                         Blood: {profile.bloodType || '?'}
                       </span>
                     </div>
                   </div>
                 )}
               </div>
             </div>
          </div>

          {/* Blood Type Selector */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Blood Type</h4>
            <div className="flex flex-wrap gap-2">
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                <button
                  key={type}
                  onClick={() => isEditing && handleChange('bloodType', type)}
                  className={`px-3 py-1 rounded-md text-sm font-bold border transition ${
                    profile.bloodType === type 
                      ? 'bg-red-500 text-white border-red-600' 
                      : isEditing 
                        ? 'bg-white text-slate-500 border-slate-200 hover:border-red-300' 
                        : 'bg-slate-50 text-slate-400 border-transparent cursor-default'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="bg-red-50 p-5 rounded-xl border border-red-100">
            <h4 className="text-sm font-bold text-red-800 uppercase tracking-wider mb-3 flex items-center gap-2">
              <i className="fas fa-phone-alt"></i> Emergency Contact
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                 <label className="text-xs text-red-400 block mb-1">Name</label>
                 <input 
                   disabled={!isEditing}
                   className={`w-full p-2 rounded border ${isEditing ? 'bg-white border-red-200 text-slate-900' : 'bg-transparent border-transparent font-medium text-slate-700'}`}
                   value={profile.emergencyContact.name}
                   onChange={(e) => handleContactChange('name', e.target.value)}
                   placeholder={isEditing ? "Contact Name" : "Not set"}
                 />
               </div>
               <div>
                 <label className="text-xs text-red-400 block mb-1">Relation</label>
                 <input 
                   disabled={!isEditing}
                   className={`w-full p-2 rounded border ${isEditing ? 'bg-white border-red-200 text-slate-900' : 'bg-transparent border-transparent font-medium text-slate-700'}`}
                   value={profile.emergencyContact.relation}
                   onChange={(e) => handleContactChange('relation', e.target.value)}
                   placeholder={isEditing ? "e.g. Spouse" : "Not set"}
                 />
               </div>
               <div className="md:col-span-2">
                 <label className="text-xs text-red-400 block mb-1">Phone Number</label>
                 <input 
                   disabled={!isEditing}
                   className={`w-full p-2 rounded border ${isEditing ? 'bg-white border-red-200 text-slate-900' : 'bg-transparent border-transparent font-medium text-slate-700'}`}
                   value={profile.emergencyContact.phone}
                   onChange={(e) => handleContactChange('phone', e.target.value)}
                   placeholder={isEditing ? "+1 555-0123" : "Not set"}
                 />
               </div>
            </div>
          </div>
        </div>

        {/* Right Column: Medical Details */}
        <div className="flex-1 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-amber-50 px-5 py-3 border-b border-amber-100 flex items-center gap-2">
              <i className="fas fa-exclamation-circle text-amber-500"></i>
              <h4 className="font-bold text-amber-900">Allergies</h4>
            </div>
            <div className="p-5">
              {isEditing ? (
                <textarea 
                  className="w-full h-32 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-200 focus:outline-none resize-none text-slate-900 bg-white"
                  placeholder="List any allergies (e.g. Peanuts, Penicillin)..."
                  value={profile.allergies}
                  onChange={(e) => handleChange('allergies', e.target.value)}
                ></textarea>
              ) : (
                <div className="min-h-[8rem]">
                  {profile.allergies ? (
                    <ul className="list-disc list-inside space-y-2 text-slate-700">
                      {profile.allergies.split(',').map((item, i) => item.trim() && (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400 italic">No allergies listed.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-blue-50 px-5 py-3 border-b border-blue-100 flex items-center gap-2">
              <i className="fas fa-notes-medical text-blue-500"></i>
              <h4 className="font-bold text-blue-900">Chronic Conditions</h4>
            </div>
            <div className="p-5">
              {isEditing ? (
                <textarea 
                  className="w-full h-32 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none text-slate-900 bg-white"
                  placeholder="List chronic conditions (e.g. Diabetes, Hypertension)..."
                  value={profile.conditions}
                  onChange={(e) => handleChange('conditions', e.target.value)}
                ></textarea>
              ) : (
                <div className="min-h-[8rem]">
                  {profile.conditions ? (
                    <ul className="list-disc list-inside space-y-2 text-slate-700">
                      {profile.conditions.split(',').map((item, i) => item.trim() && (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400 italic">No conditions listed.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};