import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

export const ImageTools: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [output, setOutput] = useState<string>(''); // Text result or Image Base64
  const [loading, setLoading] = useState(false);
  const [tool, setTool] = useState<'analyze' | 'edit'>('analyze');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        setOutput('');
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!preview || loading) return;
    setLoading(true);
    
    // Extract proper mime type (e.g., 'image/png') and base64 data
    const parts = preview.split(';');
    const mimeType = parts[0].split(':')[1];
    const base64Data = parts[1].split(',')[1];

    if (tool === 'analyze') {
      const result = await GeminiService.analyzeImage(base64Data, mimeType, prompt || "Describe this medical image or document in detail.");
      setOutput(result);
    } else {
      const result = await GeminiService.editImage(base64Data, mimeType, prompt || "Enhance clarity");
      if (result) {
        setOutput(`data:image/jpeg;base64,${result}`);
      } else {
        alert("Image editing failed.");
      }
    }
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full overflow-y-auto">
      <h2 className="text-2xl font-bold text-teal-800 mb-6 flex items-center gap-2">
        <i className="fas fa-magic"></i> AI Vision Tools
      </h2>

      <div className="flex gap-4 mb-6 border-b border-slate-100 pb-4">
        <button
          onClick={() => { setTool('analyze'); setOutput(''); }}
          className={`flex-1 py-2 rounded-lg font-medium transition ${
            tool === 'analyze' ? 'bg-teal-100 text-teal-800' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <i className="fas fa-search mr-2"></i> Analyze
        </button>
        <button
          onClick={() => { setTool('edit'); setOutput(''); }}
          className={`flex-1 py-2 rounded-lg font-medium transition ${
            tool === 'edit' ? 'bg-teal-100 text-teal-800' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <i className="fas fa-wand-magic-sparkles mr-2"></i> Edit
        </button>
      </div>

      <div className="mb-4">
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange}
          className="block w-full text-sm text-slate-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-teal-50 file:text-teal-700
            hover:file:bg-teal-100"
        />
      </div>

      {preview && (
        <div className="mb-4">
          <p className="text-xs text-slate-500 mb-2 font-bold">Original:</p>
          <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded-lg border border-slate-200" />
        </div>
      )}

      <div className="mb-4">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={tool === 'analyze' ? "Ask about the image (optional)..." : "Describe the edit (e.g., 'Make it clearer')..."}
          className="w-full p-4 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-900 bg-white placeholder-slate-400 text-lg font-medium"
        />
      </div>

      <button
        onClick={processImage}
        disabled={!preview || loading}
        className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition disabled:opacity-50 mb-6"
      >
        {loading ? 'Processing...' : `Run ${tool === 'analyze' ? 'Analysis' : 'Edit'}`}
      </button>

      {output && (
        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
          <h3 className="font-bold text-teal-900 mb-2">Result:</h3>
          {tool === 'analyze' ? (
            <p className="text-slate-700 whitespace-pre-wrap">{output}</p>
          ) : (
            <img src={output} alt="Edited result" className="w-full rounded-lg" />
          )}
        </div>
      )}
    </div>
  );
};