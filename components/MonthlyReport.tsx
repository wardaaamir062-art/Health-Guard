import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { GeminiService } from '../services/geminiService';
import { DailyLog } from '../types';
import ReactMarkdown from 'react-markdown';

export const MonthlyReport: React.FC = () => {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [report, setReport] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLogs(StorageService.getDailyLogs());
  }, []);

  const generateAIReport = async () => {
    setLoading(true);
    const profile = StorageService.getProfile();
    const result = await GeminiService.analyzeHealthTrends(logs, profile);
    setReport(result);
    setLoading(false);
  };

  // Stats Calculation
  const totalLogs = logs.length;
  const goodDays = logs.filter(l => l.mood === 'Good' || l.mood === 'Great').length;
  const adherence = totalLogs ? Math.round((logs.filter(l => l.medicationTaken === 'All').length / totalLogs) * 100) : 0;
  const dietScore = totalLogs ? Math.round((logs.filter(l => l.dietFollowed).length / totalLogs) * 100) : 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-teal-800 flex items-center gap-2">
          <i className="fas fa-chart-line"></i> Monthly Recovery Report
        </h2>
        <button
          onClick={generateAIReport}
          disabled={loading || logs.length === 0}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 text-sm font-medium flex items-center gap-2"
        >
          {loading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-magic"></i>}
          Analyze Trends
        </button>
      </div>

      {logs.length === 0 ? (
         <div className="text-center py-12 text-slate-400">
             <i className="fas fa-clipboard-list text-4xl mb-3"></i>
             <p>No logs found. Use the "Daily Check-in" on the Dashboard to start tracking.</p>
         </div>
      ) : (
        <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard 
                  label="Days Tracked" 
                  value={totalLogs.toString()} 
                  icon="fa-calendar-day" 
                  color="bg-blue-50 text-blue-700" 
                />
                <StatCard 
                  label="Positive Mood" 
                  value={`${goodDays} Days`} 
                  icon="fa-smile" 
                  color="bg-yellow-50 text-yellow-600" 
                />
                <StatCard 
                  label="Medication Adherence" 
                  value={`${adherence}%`} 
                  icon="fa-pills" 
                  color={adherence > 80 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"} 
                />
                <StatCard 
                  label="Diet Consistency" 
                  value={`${dietScore}%`} 
                  icon="fa-apple-alt" 
                  color={dietScore > 80 ? "bg-teal-50 text-teal-700" : "bg-orange-50 text-orange-700"} 
                />
            </div>

            {/* AI Report Section */}
            {report && (
                <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-xl p-6 shadow-sm">
                    <h3 className="font-bold text-indigo-900 mb-4 flex items-center gap-2">
                        <i className="fas fa-robot"></i> AI Analysis
                    </h3>
                    <div className="prose prose-sm prose-indigo max-w-none">
                        <ReactMarkdown>{report}</ReactMarkdown>
                    </div>
                </div>
            )}

            {/* Recent Logs List */}
            <div>
                <h3 className="font-bold text-slate-700 mb-3">Recent Logs</h3>
                <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="min-w-full bg-white">
                        <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500">
                            <tr>
                                <th className="px-4 py-3 text-left">Date</th>
                                <th className="px-4 py-3 text-left">Mood</th>
                                <th className="px-4 py-3 text-left">Meds</th>
                                <th className="px-4 py-3 text-left">Diet</th>
                                <th className="px-4 py-3 text-left">Symptoms</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {logs.slice(0, 10).map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50 transition">
                                    <td className="px-4 py-3 text-slate-600">{log.date}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                            log.mood === 'Great' || log.mood === 'Good' ? 'bg-green-100 text-green-700' :
                                            log.mood === 'Okay' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                        }`}>{log.mood}</span>
                                    </td>
                                    <td className="px-4 py-3">
                                        {log.medicationTaken === 'All' ? <i className="fas fa-check-circle text-green-500"></i> :
                                         log.medicationTaken === 'Some' ? <i className="fas fa-exclamation-circle text-yellow-500"></i> :
                                         <i className="fas fa-times-circle text-red-500"></i>}
                                    </td>
                                    <td className="px-4 py-3">
                                        {log.dietFollowed ? <span className="text-teal-600 font-bold">Yes</span> : <span className="text-slate-400">No</span>}
                                    </td>
                                    <td className="px-4 py-3 text-slate-500 truncate max-w-[150px]">{log.symptoms}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, value, icon, color }: any) => (
    <div className={`p-4 rounded-xl ${color} flex flex-col items-center text-center`}>
        <i className={`fas ${icon} text-2xl mb-2 opacity-80`}></i>
        <span className="text-2xl font-bold">{value}</span>
        <span className="text-xs font-medium uppercase tracking-wide opacity-70">{label}</span>
    </div>
);