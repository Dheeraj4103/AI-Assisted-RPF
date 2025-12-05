import React, { useState } from 'react';
import { Upload, X, Loader } from 'lucide-react';

import { Proposal } from '../types';

interface QuotationManagerProps {
    rfpId: string;
    quotations: Proposal[];
    onAdd: (quotation: any) => Promise<void>;
    isLoading?: boolean;
}

export const QuotationManager: React.FC<QuotationManagerProps> = ({
    rfpId,
    quotations,
    onAdd,
    isLoading = false
}) => {
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        vendorName: '',
        totalPrice: 0,
        deliveryTimeDays: 5,
        warrantyMonths: 12,
        paymentTerms: 'Net 30',
        rawContent: ''
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            // Construct the nested structure expected by Proposal type and backend
            const payload = {
                vendorName: formData.vendorName,
                rawContent: formData.rawContent || 'Manual entry',
                extractedData: {
                    totalPrice: formData.totalPrice,
                    deliveryTimeDays: formData.deliveryTimeDays,
                    warrantyMonths: formData.warrantyMonths,
                    paymentTerms: formData.paymentTerms,
                    technicalComplianceScore: 0,
                    notes: ''
                },
                // Add a dummy vendorId for backend validation if possible, or let it fail to local
                vendorId: '000000000000000000000000'
            };

            await onAdd(payload);
            setFormData({
                vendorName: '',
                totalPrice: 0,
                deliveryTimeDays: 5,
                warrantyMonths: 12,
                paymentTerms: 'Net 30',
                rawContent: ''
            });
            setShowForm(false);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            Submitted: 'bg-blue-100 text-blue-800',
            Evaluated: 'bg-purple-100 text-purple-800',
            Ranked: 'bg-indigo-100 text-indigo-800',
            Selected: 'bg-green-100 text-green-800',
            Rejected: 'bg-red-100 text-red-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Quotations</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    disabled={isLoading || submitting}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    <Upload size={18} />
                    Add Quotation
                </button>
            </div>

            {showForm && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Vendor Name</label>
                            <input
                                type="text"
                                required
                                value={formData.vendorName}
                                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Price ($)</label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={formData.totalPrice}
                                    onChange={(e) => setFormData({ ...formData, totalPrice: parseFloat(e.target.value) })}
                                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Delivery (days)</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    value={formData.deliveryTimeDays}
                                    onChange={(e) => setFormData({ ...formData, deliveryTimeDays: parseInt(e.target.value) })}
                                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Warranty (months)</label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    value={formData.warrantyMonths}
                                    onChange={(e) => setFormData({ ...formData, warrantyMonths: parseInt(e.target.value) })}
                                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Payment Terms</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.paymentTerms}
                                    onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g. Net 30"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Details / Email Content</label>
                            <textarea
                                value={formData.rawContent}
                                onChange={(e) => setFormData({ ...formData, rawContent: e.target.value })}
                                rows={3}
                                placeholder="Paste vendor email or quotation details here..."
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div className="flex gap-2 justify-end">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {submitting && <Loader size={16} className="animate-spin" />}
                                Save Quotation
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-3">
                {quotations.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>No quotations yet. Upload vendor quotations to get started.</p>
                    </div>
                ) : (
                    quotations.map((q) => (
                        <div key={q.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h3 className="font-semibold text-gray-900">{q.vendorName}</h3>
                                    <p className="text-sm text-gray-600">{q.rawContent.substring(0, 50)}...</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(q.status)}`}>
                                    {q.status}
                                </span>
                            </div>
                            <div className="grid grid-cols-4 gap-4 text-sm">
                                <div>
                                    <span className="text-gray-600">Price:</span>
                                    <p className="font-semibold">${q.extractedData.totalPrice.toLocaleString()}</p>
                                </div>
                                <div>
                                    <span className="text-gray-600">Delivery:</span>
                                    <p className="font-semibold">{q.extractedData.deliveryTimeDays} days</p>
                                </div>
                                <div>
                                    <span className="text-gray-600">Warranty:</span>
                                    <p className="font-semibold">{q.extractedData.warrantyMonths} months</p>
                                </div>
                                <div>
                                    <span className="text-gray-600">Terms:</span>
                                    <p className="font-semibold">{q.extractedData.paymentTerms}</p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default QuotationManager;
