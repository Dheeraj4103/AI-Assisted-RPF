import React, { useState } from 'react';
import { useAppContext } from '../App';
import { Plus, Search, Building2 } from 'lucide-react';
import { CreateVendorModal } from './CreateVendorModal';

export const VendorList = () => {
    const { vendors, proposals } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Filter vendors
    const filtered = vendors.filter(v => v.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Vendor Master Data</h2>
                <div className="flex gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search vendors..."
                            className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-800"
                    >
                        <Plus size={18} /> Add Vendor
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(vendor => (
                    <div key={vendor.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                                <Building2 size={24} />
                            </div>
                            <div className="text-right">
                                <div className="text-sm font-bold text-slate-900">{vendor.rating} / 5.0</div>
                                <div className="text-xs text-slate-400">Rating</div>
                            </div>
                        </div>
                        <h3 className="font-bold text-lg text-slate-800 mb-1">{vendor.name}</h3>
                        <p className="text-sm text-slate-500 mb-4">{vendor.email}</p>

                        <div className="flex flex-wrap gap-2 mb-4">
                            {vendor.tags.map(tag => (
                                <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                    {tag}
                                </span>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-sm">
                            <span className="text-slate-500">History</span>
                            <span className="font-medium text-slate-900">
                                {proposals.filter(p => p.vendorId === vendor.id).length} Proposals
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            <CreateVendorModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
        </div>
    );
};
