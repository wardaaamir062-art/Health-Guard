import React, { useState } from 'react';
import { StorageService } from '../services/storageService';
import { GeminiService } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

export const SmartDiet: React.FC = () => {
  const [plan, setPlan] = useState('');
  const [loading, setLoading] = useState(false);

  const generatePlan = async () => {
    setLoading(true);
    const diagnosis = StorageService.getLatestDiagnosis();
    const result = await GeminiService.generateDietPlan(diagnosis);
    setPlan(result);
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-teal-800 mb-4 flex items-center gap-2">
        <i className="fas fa-carrot"></i> AI Smart Diet
      </h2>
      
      <div className="bg-teal-50 p-4 rounded-lg mb-6 border border-teal-100">
        <p className="text-teal-800 text-sm mb-2">
          Based on your latest record: 
          <span className="font-bold ml-1">{StorageService.getLatestDiagnosis()}</span>
        </p>
        <button
          onClick={generatePlan}
          disabled={loading}
          className={`w-full py-3 rounded-lg text-white font-medium transition ${
            loading ? 'bg-teal-400 cursor-wait' : 'bg-teal-600 hover:bg-teal-700'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <i className="fas fa-spinner fa-spin"></i> Generating Plan...
            </span>
          ) : (
            'Generate Meal Plan'
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto prose prose-teal max-w-none">
        {plan ? (
          <ReactMarkdown>{plan}</ReactMarkdown>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <i className="fas fa-utensils text-4xl mb-4 opacity-50"></i>
            <p>Your personalized meal plan will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};