import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { GeminiService } from '../services/geminiService';

export const DailyMotivation: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [quote, setQuote] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkAndFetchQuote = async () => {
      const today = new Date().toISOString().split('T')[0];
      const saved = StorageService.getDailyQuote();

      // If we have a saved quote for today, do NOT show it again (Popup once a day)
      if (saved && saved.date === today) {
         return;
      }
      
      // Open modal first to show loading animation
      setIsOpen(true);
      setLoading(true);

      // Fetch new quote
      const newQuote = await GeminiService.generateFunnyQuote();
      
      // Save it immediately
      StorageService.saveDailyQuote(newQuote);
      
      setQuote(newQuote);
      setLoading(false);
    };

    checkAndFetchQuote();
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden transform transition-all animate-bounce-in relative">
        
        {/* Decorative Header */}
        <div className="bg-gradient-to-r from-yellow-300 to-orange-400 p-6 flex flex-col items-center justify-center text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-20">
                <i className="fas fa-sun absolute top-[-20px] left-[-20px] text-6xl animate-spin-slow"></i>
                <i className="fas fa-laugh-beam absolute bottom-2 right-4 text-5xl"></i>
            </div>
            <i className="fas fa-mug-hot text-4xl mb-2 drop-shadow-md relative z-10"></i>
            <h3 className="font-bold text-xl drop-shadow-md tracking-wide relative z-10">Daily Dose of Joy</h3>
        </div>

        {/* Content */}
        <div className="p-8 text-center">
            {loading ? (
                <div className="py-6 flex flex-col items-center">
                    <i className="fas fa-spinner fa-spin text-orange-400 text-3xl mb-3"></i>
                    <p className="text-slate-400 text-sm font-medium animate-pulse">Brewing a joke...</p>
                </div>
            ) : (
                <>
                    <p className="text-slate-700 text-lg font-medium leading-relaxed mb-8 relative">
                        <i className="fas fa-quote-left text-orange-200 absolute -top-4 -left-2 text-2xl"></i>
                        {quote}
                        <i className="fas fa-quote-right text-orange-200 absolute -bottom-4 -right-2 text-2xl"></i>
                    </p>
                    <button 
                        onClick={() => setIsOpen(false)}
                        className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-orange-200 transition-transform active:scale-95 flex items-center gap-2 mx-auto"
                    >
                        <span>Awesome!</span>
                        <i className="fas fa-thumbs-up"></i>
                    </button>
                </>
            )}
        </div>
      </div>
    </div>
  );
};