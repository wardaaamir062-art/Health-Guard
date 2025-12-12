import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { ChatMessage } from '../types';
import ReactMarkdown from 'react-markdown';

export const AIChatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello! I am HealthGuard AI. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'standard' | 'search' | 'maps'>('standard');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    let responseText = '';
    let links: string[] = [];

    if (mode === 'search') {
      const res = await GeminiService.searchGrounded(userMsg.text);
      responseText = res.text;
      links = res.links;
    } else if (mode === 'maps') {
      // Get location for maps
      try {
         const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
         });
         const res = await GeminiService.findNearby(userMsg.text, pos.coords.latitude, pos.coords.longitude);
         responseText = res.text;
         links = res.links;
      } catch (e) {
         responseText = "Please enable location services to use Maps features.";
      }
    } else {
      // Standard Chat
      // Convert internal message format to API format
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      responseText = await GeminiService.chat(history, userMsg.text);
    }

    setMessages(prev => [...prev, { role: 'model', text: responseText, groundingLinks: links }]);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 h-full flex flex-col overflow-hidden">
      {/* Header & Mode Switcher */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-teal-50">
        <h2 className="font-bold text-teal-800"><i className="fas fa-robot mr-2"></i> Health Assistant</h2>
        <div className="flex gap-1 bg-white p-1 rounded-lg border border-teal-100">
           {(['standard', 'search', 'maps'] as const).map((m) => (
             <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1 rounded text-xs font-medium capitalize transition ${
                  mode === m ? 'bg-teal-500 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
                }`}
             >
               {m === 'standard' ? 'Chat' : m}
             </button>
           ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-teal-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
            }`}>
              <div className="prose prose-sm max-w-none dark:prose-invert">
                 <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
              
              {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200/50">
                  <p className="text-xs font-bold mb-1 opacity-70">Sources:</p>
                  <ul className="text-xs space-y-1">
                    {msg.groundingLinks.map((link, i) => (
                      <li key={i}>
                        <a href={link} target="_blank" rel="noreferrer" className="underline opacity-80 hover:opacity-100 truncate block">
                          {new URL(link).hostname}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
           <div className="flex justify-start">
             <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-slate-100">
               <div className="flex gap-2">
                 <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce"></div>
                 <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce delay-75"></div>
                 <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce delay-150"></div>
               </div>
             </div>
           </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${mode === 'standard' ? 'HealthGuard' : mode === 'search' ? 'Google Search' : 'Google Maps'}...`}
            className="flex-1 p-4 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-900 placeholder-slate-500 bg-white shadow-sm text-lg font-medium"
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button 
            onClick={sendMessage}
            disabled={loading}
            className="bg-teal-600 text-white px-5 rounded-lg hover:bg-teal-700 transition disabled:opacity-50"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};