import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';

export const EmergencySOS: React.FC = () => {
  const [status, setStatus] = useState<string>('Ready');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [emergencyPhone, setEmergencyPhone] = useState<string>('');

  useEffect(() => {
    // Load emergency contact from profile on mount
    const profile = StorageService.getProfile();
    if (profile.emergencyContact && profile.emergencyContact.phone) {
      setEmergencyPhone(profile.emergencyContact.phone);
    }
  }, []);

  const handleSOS = () => {
    setStatus('Locating...');
    if (!navigator.geolocation) {
      setStatus('Geolocation not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
        setStatus('Location Found');

        const message = `HELP ME! Medical Emergency. Location: https://maps.google.com/?q=${latitude},${longitude}`;
        
        // Use emergency phone if available, otherwise just open SMS app
        const smsLink = `sms:${emergencyPhone}?body=${encodeURIComponent(message)}`;
        
        window.open(smsLink, '_blank');
      },
      (error) => {
        setStatus('Location Error');
        console.error(error);
      }
    );
  };

  return (
    <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-100 flex flex-col items-center justify-center text-center h-full">
      <h2 className="text-3xl font-bold text-red-800 mb-2">EMERGENCY SOS</h2>
      <p className="text-red-600 mb-4 max-w-xs">
        Pressing this button will get your location and open your SMS app to send a help message.
      </p>
      
      {emergencyPhone ? (
        <p className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full mb-6">
          <i className="fas fa-phone-alt mr-1"></i> Alerting: {emergencyPhone}
        </p>
      ) : (
        <p className="text-xs text-red-400 mb-6 italic">
          (Configure emergency contact in Profile)
        </p>
      )}

      <button
        onClick={handleSOS}
        className="w-40 h-40 rounded-full bg-red-600 text-white shadow-lg hover:bg-red-700 active:scale-95 transition-all flex flex-col items-center justify-center animate-pulse-slow border-4 border-red-400"
      >
        <i className="fas fa-ambulance text-4xl mb-2"></i>
        <span className="font-bold text-xl">SOS</span>
      </button>

      <p className="mt-6 font-mono text-sm text-red-700 bg-white/50 px-4 py-2 rounded">
        Status: {status}
      </p>

      {location && (
        <div className="mt-4 text-xs text-slate-500">
          Lat: {location.lat.toFixed(5)}, Lng: {location.lng.toFixed(5)}
        </div>
      )}
    </div>
  );
};