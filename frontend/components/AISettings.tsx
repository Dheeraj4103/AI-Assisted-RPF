import React, { useState } from 'react';
import { useAppContext } from '../App';
import { Save, Lock, RefreshCcw } from 'lucide-react';
import { DEFAULT_WEIGHTS } from '../types';

export const AISettings = () => {
  const { apiKey, setApiKey, evaluationWeights, updateWeights } = useAppContext();
  const [localKey, setLocalKey] = useState(apiKey);

  const handleSaveKey = () => {
    setApiKey(localKey);
    alert('API Key Saved');
  };

  const resetWeights = () => {
    updateWeights(DEFAULT_WEIGHTS);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
        <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">AI Configuration</h2>
            <p className="text-slate-500">Manage your Google Gemini API connection and view the learning model's current state.</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Lock size={20} className="text-slate-400" /> API Connection
            </h3>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Gemini API Key</label>
                    <div className="flex gap-2">
                        <input 
                            type="password" 
                            className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                            value={localKey}
                            onChange={(e) => setLocalKey(e.target.value)}
                            placeholder="AIzaSy..."
                        />
                        <button 
                            onClick={handleSaveKey}
                            className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 flex items-center gap-2"
                        >
                            <Save size={18} /> Save
                        </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                        The key is stored in your browser's local storage.
                    </p>
                </div>
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500"></div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg">Dynamic Evaluation Weights</h3>
                <button 
                    onClick={resetWeights}
                    className="text-xs flex items-center gap-1 text-slate-500 hover:text-slate-800"
                >
                    <RefreshCcw size={14} /> Reset to Default
                </button>
            </div>
            
            <p className="text-sm text-slate-500 mb-6">
                These weights are <strong>auto-tuned</strong> by the AI when you reject its recommendations and provide feedback. 
                They determine how future proposals are ranked.
            </p>

            <div className="space-y-6">
                <WeightSlider label="Technical Compliance" value={evaluationWeights.technicalCompliance} />
                <WeightSlider label="Price / Cost" value={evaluationWeights.price} />
                <WeightSlider label="Delivery Speed & Support" value={evaluationWeights.deliverySupport} />
                <WeightSlider label="Vendor Reputation" value={evaluationWeights.vendorExperience} />
            </div>
        </div>
    </div>
  );
};

const WeightSlider = ({ label, value }: { label: string, value: number }) => (
    <div>
        <div className="flex justify-between mb-2">
            <span className="font-medium text-slate-700">{label}</span>
            <span className="font-bold text-indigo-600">{value}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2">
            <div 
                className="h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${value}%` }}
            ></div>
        </div>
    </div>
);
