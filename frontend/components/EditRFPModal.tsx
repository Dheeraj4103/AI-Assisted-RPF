import React, { useState } from 'react';
import { X } from 'lucide-react';
import { RFP } from '../types';

interface EditRFPModalProps {
    rfp: RFP;
    onClose: () => void;
    onSave: (updatedRFP: RFP) => void;
}

export const EditRFPModal: React.FC<EditRFPModalProps> = ({ rfp, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        title: rfp.title,
        description: rfp.description,
        budget: rfp.budget,
        deadline: rfp.deadline,
        items: rfp.items || [],
        requirements: rfp.requirements || []
    });

    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const updatedRFP: RFP = {
                ...rfp,
                ...formData
            };
            onSave(updatedRFP);
            onClose();
        } catch (error) {
            console.error('Error saving RFP:', error);
            alert('Failed to save RFP');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8 my-8 animate-in zoom-in duration-200">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Edit RFP</h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            RFP Title
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => handleChange('title', e.target.value)}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Enter RFP title"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            rows={5}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            placeholder="Enter detailed RFP description"
                        />
                    </div>

                    {/* Budget */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Budget ($)
                        </label>
                        <input
                            type="number"
                            value={formData.budget}
                            onChange={(e) => handleChange('budget', parseFloat(e.target.value))}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Enter budget amount"
                        />
                    </div>

                    {/* Deadline */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Deadline
                        </label>
                        <input
                            type="date"
                            value={formData.deadline}
                            onChange={(e) => handleChange('deadline', e.target.value)}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Requirements */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Requirements
                        </label>
                        <textarea
                            value={formData.requirements.join('\n')}
                            onChange={(e) => handleChange('requirements', e.target.value.split('\n').filter(r => r.trim()))}
                            rows={3}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            placeholder="Enter requirements (one per line)"
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};
