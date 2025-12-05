import React, { useState } from 'react';
import { ArrowLeft, Plus, Mail, RefreshCw, Trophy, AlertTriangle, Sparkles, Loader2, Edit2 } from 'lucide-react';
import { RFP, RFPStatus, Proposal } from '../types';
import { useAppContext } from '../App';
import { parseVendorEmail, evaluateProposals, tuneEvaluationWeights } from '../services/geminiService';
import api from '../services/api';
import { EditRFPModal } from './EditRFPModal';
import { v4 as uuidv4 } from 'uuid';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer } from 'recharts';

export const RFPDetail = ({ rfp, onBack }: { rfp: RFP, onBack: () => void }) => {
    const { proposals, vendors, addProposal, evaluationWeights, updateWeights } = useAppContext();
    const [ingestOpen, setIngestOpen] = useState(false);
    const [emailText, setEmailText] = useState('');
    const [selectedVendor, setSelectedVendor] = useState('');
    const [loading, setLoading] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Evaluation State
    const rfpProposals = proposals.filter(p => p.rfpId === rfp.id);
    const [evaluatedProposals, setEvaluatedProposals] = useState<Proposal[]>([]);
    const [aiSummary, setAiSummary] = useState('');
    const [showFeedbackModal, setShowFeedbackModal] = useState<Proposal | null>(null);

    const handleIngest = async () => {
        if (!emailText || !selectedVendor) return;
        setLoading(true);
        try {
            const extracted = await parseVendorEmail(emailText, rfp);
            const vendorName = vendors.find(v => v.id === selectedVendor)?.name || "Unknown";

            const newProposal: Proposal = {
                id: uuidv4(),
                rfpId: rfp.id,
                vendorId: selectedVendor,
                vendorName,
                rawContent: emailText,
                extractedData: extracted,
                aiAnalysis: '',
                score: 0
            };

            addProposal(newProposal);
            setIngestOpen(false);
            setEmailText('');
        } catch (e) {
            alert("Failed to parse email. Check API key.");
        } finally {
            setLoading(false);
        }
    };

    const runEvaluation = async () => {
        if (rfpProposals.length === 0) return;
        setLoading(true);
        try {
            const { rankedProposals, reasoning } = await evaluateProposals(rfpProposals, evaluationWeights);
            setEvaluatedProposals(rankedProposals);
            setAiSummary(reasoning);
        } catch (e) {
            console.error(e);
            alert("Evaluation failed.");
        } finally {
            setLoading(false);
        }
    };

    // --- Auto Tuning Logic ---
    const handleSelectWinner = (proposal: Proposal) => {
        if (!evaluatedProposals.length) return;
        const topRanked = evaluatedProposals[0];

        // If user picks someone other than rank #1, trigger feedback loop
        if (proposal.id !== topRanked.id) {
            setShowFeedbackModal(proposal);
        } else {
            alert(`Contract awarded to ${proposal.vendorName}!`);
            // In a real app, update RFP status here
        }
    };

    const handleSendToVendors = async () => {
        if (!vendors.length) {
            alert("No vendors available to send to.");
            return;
        }
        if (!confirm(`Send this RFP to ${vendors.length} vendors?`)) return;

        setLoading(true);
        try {
            const vendorIds = vendors.map(v => v.id);
            await api.sendRFPToVendors(rfp.id, vendorIds);
            alert("RFP sent successfully!");
        } catch (e) {
            console.error(e);
            alert("Failed to send RFP.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <button onClick={onBack} className="text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2">
                        <ArrowLeft size={16} /> Back to Dashboard
                    </button>
                    <h1 className="text-3xl font-bold text-slate-900">{rfp.title}</h1>
                    <div className="flex gap-4 mt-2 text-sm text-slate-500">
                        <span>Status: {rfp.status}</span>
                        <span>•</span>
                        <span>Budget: ${rfp.budget.toLocaleString()}</span>
                        <span>•</span>
                        <span>Deadline: {new Date(rfp.deadline).toLocaleDateString()}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="bg-slate-200 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-300"
                    >
                        <Edit2 size={18} /> Edit
                    </button>
                    <button
                        onClick={() => setIngestOpen(!ingestOpen)}
                        className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-50"
                    >
                        <Mail size={18} /> Ingest Proposal
                    </button>
                    <button
                        onClick={handleSendToVendors}
                        disabled={loading}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? <RefreshCw className="animate-spin" size={18} /> : <Mail size={18} />} Send to Vendors
                    </button>
                    <button
                        onClick={runEvaluation}
                        disabled={rfpProposals.length < 2 || loading}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {loading ? <RefreshCw className="animate-spin" size={18} /> : <Trophy size={18} />}
                        Run AI Comparison
                    </button>
                </div>
            </div>

            {/* Ingestion Panel */}
            {ingestOpen && (
                <div className="bg-white p-6 rounded-xl border border-indigo-100 shadow-lg ring-4 ring-indigo-50/50">
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                        <Mail className="text-indigo-500" />
                        Ingest Vendor Email Response
                    </h3>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Select Vendor</label>
                            <select
                                className="w-full p-2 border rounded-lg"
                                value={selectedVendor}
                                onChange={(e) => setSelectedVendor(e.target.value)}
                            >
                                <option value="">-- Choose Vendor --</option>
                                {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Paste Email Content</label>
                            <textarea
                                className="w-full h-32 p-3 border rounded-lg text-sm"
                                placeholder="Paste the raw text from the vendor's email here..."
                                value={emailText}
                                onChange={(e) => setEmailText(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={handleIngest}
                            disabled={loading || !selectedVendor || !emailText}
                            className="bg-slate-900 text-white px-6 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50"
                        >
                            {loading ? 'Analyzing...' : 'Parse & Add Proposal'}
                        </button>
                    </div>
                </div>
            )}

            {/* Comparison Matrix & Results */}
            {(evaluatedProposals.length > 0 || rfpProposals.length > 0) && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* List of Proposals */}
                    <div className="lg:col-span-2 space-y-4">
                        <h3 className="font-bold text-lg text-slate-800">Proposals ({rfpProposals.length})</h3>
                        {(evaluatedProposals.length > 0 ? evaluatedProposals : rfpProposals).map((p, idx) => (
                            <div key={p.id} className={`bg-white border rounded-xl p-6 shadow-sm relative overflow-hidden transition-all ${evaluatedProposals.length > 0 && idx === 0 ? 'ring-2 ring-yellow-400 border-yellow-400' : 'border-slate-200'}`}>
                                {evaluatedProposals.length > 0 && idx === 0 && (
                                    <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-bl-lg">
                                        AI RECOMMENDED
                                    </div>
                                )}
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h4 className="text-xl font-bold text-slate-800">{p.vendorName}</h4>
                                        <div className="flex gap-4 text-sm text-slate-500 mt-1">
                                            <span>${p.extractedData.totalPrice.toLocaleString()}</span>
                                            <span>{p.extractedData.deliveryTimeDays} Days Delivery</span>
                                        </div>
                                    </div>
                                    {p.score > 0 && (
                                        <div className="text-right">
                                            <div className="text-3xl font-bold text-indigo-600">{p.score}</div>
                                            <div className="text-xs text-slate-400 uppercase tracking-wider">Score</div>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                                    <div className="bg-slate-50 p-3 rounded">
                                        <span className="text-slate-500 block text-xs uppercase mb-1">Tech Compliance</span>
                                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                            <div className="bg-blue-500 h-full" style={{ width: `${p.extractedData.technicalComplianceScore}%` }}></div>
                                        </div>
                                        <span className="text-xs font-medium mt-1 block text-right">{p.extractedData.technicalComplianceScore}%</span>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded">
                                        <span className="text-slate-500 block text-xs uppercase mb-1">Key Terms</span>
                                        <span className="font-medium text-slate-700">{p.extractedData.paymentTerms}, {p.extractedData.warrantyMonths}m Warranty</span>
                                    </div>
                                </div>

                                {p.aiAnalysis && (
                                    <div className="text-sm text-slate-600 bg-indigo-50/50 p-3 rounded border border-indigo-100 italic mb-4">
                                        "{p.aiAnalysis}"
                                    </div>
                                )}

                                <button
                                    onClick={() => handleSelectWinner(p)}
                                    className="w-full py-2 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition-colors"
                                >
                                    Select Vendor
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Charts & Summary */}
                    <div className="space-y-6">
                        {/* AI Summary Card */}
                        {aiSummary && (
                            <div className="bg-indigo-900 text-indigo-50 p-6 rounded-xl shadow-lg">
                                <h3 className="font-bold flex items-center gap-2 mb-3">
                                    <Sparkles size={18} className="text-indigo-300" />
                                    AI Executive Summary
                                </h3>
                                <p className="text-sm leading-relaxed opacity-90">{aiSummary}</p>
                            </div>
                        )}

                        {/* Radar Chart */}
                        {evaluatedProposals.length > 0 && (
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                                <h4 className="font-bold text-center mb-4 text-slate-700">Comparative Analysis</h4>
                                <div className="h-64 w-full text-xs">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                                            { subject: 'Price', ...evaluatedProposals.slice(0, 3).reduce((acc, p) => ({ ...acc, [p.id]: Math.max(0, 100 - (p.extractedData.totalPrice / 1000)) }), {}) },
                                            { subject: 'Tech', ...evaluatedProposals.slice(0, 3).reduce((acc, p) => ({ ...acc, [p.id]: p.extractedData.technicalComplianceScore }), {}) },
                                            { subject: 'Delivery', ...evaluatedProposals.slice(0, 3).reduce((acc, p) => ({ ...acc, [p.id]: Math.max(0, 100 - p.extractedData.deliveryTimeDays) }), {}) },
                                            { subject: 'Experience', ...evaluatedProposals.slice(0, 3).reduce((acc, p) => ({ ...acc, [p.id]: 80 }), {}) }
                                        ]}>
                                            <PolarGrid />
                                            <PolarAngleAxis dataKey="subject" />
                                            <PolarRadiusAxis angle={30} domain={[0, 100]} />
                                            {evaluatedProposals.slice(0, 3).map((p, i) => {
                                                const colors = ['#4f46e5', '#10b981', '#f59e0b'];
                                                return (
                                                    <Radar key={p.id} name={p.vendorName} dataKey={p.id} stroke={colors[i]} fill={colors[i]} fillOpacity={0.3} />
                                                );
                                            })}
                                            <Legend />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        {/* Current Weights */}
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold text-slate-700">Current Criteria Weights</h4>
                            </div>
                            <div className="space-y-3 text-sm">
                                <WeightBar label="Tech Compliance" val={evaluationWeights.technicalCompliance} color="bg-blue-500" />
                                <WeightBar label="Price" val={evaluationWeights.price} color="bg-green-500" />
                                <WeightBar label="Delivery" val={evaluationWeights.deliverySupport} color="bg-orange-500" />
                                <WeightBar label="Vendor Exp." val={evaluationWeights.vendorExperience} color="bg-purple-500" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showFeedbackModal && evaluatedProposals.length > 0 && (
                <FeedbackModal
                    winner={evaluatedProposals[0]}
                    selected={showFeedbackModal}
                    onClose={() => setShowFeedbackModal(null)}
                />
            )}

            {isEditModalOpen && (
                <EditRFPModal
                    rfp={rfp}
                    onClose={() => setIsEditModalOpen(false)}
                    onSave={(updatedRFP) => {
                        console.log('RFP updated:', updatedRFP);
                        setIsEditModalOpen(false);
                    }}
                />
            )}
        </div>
    );
};

// Helper for the feedback modal
const FeedbackModal = ({ winner, selected, onClose }: { winner: Proposal, selected: Proposal, onClose: () => void }) => {
    const { evaluationWeights, updateWeights } = useAppContext();
    const [reason, setReason] = useState('');
    const [isTuning, setIsTuning] = useState(false);

    const handleSubmit = async () => {
        setIsTuning(true);
        try {
            const result = await tuneEvaluationWeights(evaluationWeights, winner, selected, reason);
            updateWeights(result.newWeights);
            alert(`System updated! ${result.explanation}`);
            onClose();
        } catch (e) {
            console.error(e);
            alert("Failed to auto-tune.");
        } finally {
            setIsTuning(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 animate-in zoom-in duration-200">
                <div className="flex items-center gap-3 mb-4 text-amber-600">
                    <AlertTriangle size={24} />
                    <h3 className="text-xl font-bold">Deviation Detected</h3>
                </div>
                <p className="text-slate-600 mb-4">
                    The AI recommended <strong>{winner.vendorName}</strong>, but you selected <strong>{selected.vendorName}</strong>.
                </p>
                <p className="text-sm font-medium text-slate-800 mb-2">Help the system learn. Why did you make this choice?</p>

                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="E.g., Even though they are slower, their price is significantly lower and we are under budget pressure."
                    className="w-full h-32 border rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 mb-6"
                />

                <div className="flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Skip Feedback</button>
                    <button
                        onClick={handleSubmit}
                        disabled={!reason || isTuning}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                    >
                        {isTuning ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                        Auto-Tune Weights
                    </button>
                </div>
            </div>
        </div>
    );
};

const WeightBar = ({ label, val, color }: any) => (
    <div>
        <div className="flex justify-between mb-1 text-xs text-slate-500">
            <span>{label}</span>
            <span>{val}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div className={`h-full ${color}`} style={{ width: `${val}%` }}></div>
        </div>
    </div>
);