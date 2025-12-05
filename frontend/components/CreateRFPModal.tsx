import React, { useState } from 'react';
import { X, Sparkles, Loader2, Send, Edit2, Check } from 'lucide-react';
import { parseRFPRequirement } from '../services/geminiService';
import { useAppContext } from '../App';
import { RFP, RFPStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const CreateRFPModal = ({ onClose }: { onClose: () => void }) => {
  const { addRFP, apiKey } = useAppContext();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [parsedData, setParsedData] = useState<Partial<RFP> | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editedData, setEditedData] = useState<Partial<RFP> | null>(null);

  const handleGenerate = async () => {
    if (!apiKey) return alert("Please set API Key in settings first.");
    if (!prompt.trim()) return;

    setLoading(true);
    try {
      const result = await parseRFPRequirement(prompt);
      setParsedData(result);
      setEditedData(result); // Initialize edit state
      setEditMode(false); // Start with preview mode
    } catch (e) {
      console.error(e);
      alert("Failed to generate RFP. Check API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!parsedData) return;

    const dataToSave = editMode ? editedData : parsedData;
    if (!dataToSave) return;

    const newRFP: RFP = {
      id: uuidv4(),
      organizationId: '507f1f77bcf86cd799439011', // Hardcoded valid ObjectId for now
      title: dataToSave.title || 'Untitled RFP',
      description: prompt,
      budget: dataToSave.budget || 0,
      status: RFPStatus.OPEN,
      createdAt: new Date().toISOString(),
      deadline: (dataToSave.deadline && !isNaN(Date.parse(dataToSave.deadline)))
        ? new Date(dataToSave.deadline).toISOString()
        : new Date(Date.now() + 86400000 * 30).toISOString(),
      items: dataToSave.items || [],
      requirements: dataToSave.requirements || []
    };

    setSaving(true);
    try {
      await addRFP(newRFP);
      onClose();
    } catch (err) {
      console.error('Error saving RFP:', err);
      alert('Failed to save RFP');
    } finally {
      setSaving(false);
    }
  };

  const displayData = editMode ? editedData : parsedData;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="text-indigo-600" size={24} />
            AI RFP Creator
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {!parsedData ? (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Describe what you need in plain English
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g., I need to buy 20 high-end laptops for our design team. Budget is around $50k. Need delivery within 30 days. Also need 20 docking stations."
                className="w-full h-40 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none text-slate-700 leading-relaxed"
              />
              <div className="bg-indigo-50 text-indigo-700 p-4 rounded-lg text-sm">
                <strong>Tip:</strong> Be specific about quantities, budget, and timelines for better results.
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-full text-green-700">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-green-900">RFP Structure Generated</h3>
                    <p className="text-green-700 text-sm">Review the details below before publishing.</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setEditMode(!editMode);
                    if (!editMode) setEditedData(JSON.parse(JSON.stringify(parsedData))); // Deep copy
                  }}
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg flex items-center gap-1 transition-colors"
                >
                  <Edit2 size={14} />
                  {editMode ? 'Done Editing' : 'Edit'}
                </button>
              </div>

              {editMode ? (
                <div className="space-y-4 bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-900">Edit RFP Details</h4>

                  <div>
                    <label className="text-sm font-medium text-slate-700">Title</label>
                    <input
                      type="text"
                      value={editedData?.title || ''}
                      onChange={(e) => setEditedData({ ...editedData, title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">Budget ($)</label>
                    <input
                      type="number"
                      value={editedData?.budget || 0}
                      onChange={(e) => setEditedData({ ...editedData, budget: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">Deadline</label>
                    <input
                      type="date"
                      value={editedData?.deadline ? new Date(editedData.deadline).toISOString().split('T')[0] : ''}
                      onChange={(e) => setEditedData({ ...editedData, deadline: new Date(e.target.value).toISOString() })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <span className="text-xs text-slate-500 uppercase font-bold">Title</span>
                      <div className="font-semibold">{displayData?.title}</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <span className="text-xs text-slate-500 uppercase font-bold">Budget</span>
                      <div className="font-semibold text-green-600">${displayData?.budget?.toLocaleString()}</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-800 mb-2">Line Items</h4>
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-100 text-slate-600">
                          <tr>
                            <th className="px-4 py-2 text-left">Item</th>
                            <th className="px-4 py-2 text-center">Qty</th>
                            <th className="px-4 py-2 text-left">Specs</th>
                          </tr>
                        </thead>
                        <tbody>
                          {displayData?.items?.map((item, i) => (
                            <tr key={i} className="border-t border-slate-100">
                              <td className="px-4 py-2 font-medium">{item.description}</td>
                              <td className="px-4 py-2 text-center">{item.quantity}</td>
                              <td className="px-4 py-2 text-slate-500">{item.specification}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-800 mb-2">Requirements</h4>
                    <div className="flex flex-wrap gap-2">
                      {displayData?.requirements?.map((req, i) => (
                        <span key={i} className="px-3 py-1 bg-slate-100 rounded-full text-sm text-slate-600 border border-slate-200">
                          {req}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          {!parsedData ? (
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
              Generate Structure
            </button>
          ) : (
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors"
            >
              {saving ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              {saving ? 'Creating...' : 'Create RFP'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
