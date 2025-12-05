import React, { useState } from 'react';
import { TrendingUp, AlertCircle, CheckCircle, Clock, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface TuningEntry {
    _id: string;
    rfpId: string;
    timestamp: string;
    previousWeights: {
        technical: number;
        price: number;
        delivery: number;
        vendor: number;
    };
    newWeights: {
        technical: number;
        price: number;
        delivery: number;
        vendor: number;
    };
    patterns: Array<{
        type: string;
        confidence: number;
        description: string;
    }>;
    overallConfidence: number;
    divergencesAnalyzed: number;
    reasoning: string;
}

interface TuningHistoryViewerProps {
    tuningHistory: TuningEntry[];
    isLoading?: boolean;
}

export const TuningHistoryViewer: React.FC<TuningHistoryViewerProps> = ({
    tuningHistory,
    isLoading = false
}) => {
    const [selectedEntry, setSelectedEntry] = useState<TuningEntry | null>(
        tuningHistory.length > 0 ? tuningHistory[0] : null
    );

    if (isLoading) {
        return (
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="ml-3 text-gray-600">Loading tuning history...</p>
                </div>
            </div>
        );
    }

    if (tuningHistory.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-6">
                <div className="text-center py-12 text-gray-500">
                    <Clock size={32} className="mx-auto mb-3 text-gray-400" />
                    <p>No weight adjustments yet.</p>
                    <p className="text-sm mt-2 text-gray-600">
                        Submit 5+ divergent feedback entries to trigger auto-tuning.
                    </p>
                </div>
            </div>
        );
    }

    // Prepare chart data showing weight progression
    const chartData = tuningHistory.map((entry, idx) => ({
        tuning: `Tuning ${idx + 1}`,
        Technical: entry.newWeights.technical,
        Price: entry.newWeights.price,
        Delivery: entry.newWeights.delivery,
        Vendor: entry.newWeights.vendor
    }));

    // Add initial weights as starting point if history exists
    if (tuningHistory.length > 0) {
        const firstEntry = tuningHistory[0];
        chartData.unshift({
            tuning: 'Initial',
            Technical: firstEntry.previousWeights.technical,
            Price: firstEntry.previousWeights.price,
            Delivery: firstEntry.previousWeights.delivery,
            Vendor: firstEntry.previousWeights.vendor
        });
    }

    const getConfidenceColor = (confidence: number) => {
        if (confidence >= 75) return 'text-green-600';
        if (confidence >= 50) return 'text-yellow-600';
        return 'text-orange-600';
    };

    const getConfidenceBgColor = (confidence: number) => {
        if (confidence >= 75) return 'bg-green-50 border-green-200';
        if (confidence >= 50) return 'bg-yellow-50 border-yellow-200';
        return 'bg-orange-50 border-orange-200';
    };

    return (
        <div className="space-y-6">
            {/* Weight Evolution Chart */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Weight Evolution</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="tuning" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="Technical" stroke="#8b5cf6" strokeWidth={2} />
                        <Line type="monotone" dataKey="Price" stroke="#06b6d4" strokeWidth={2} />
                        <Line type="monotone" dataKey="Delivery" stroke="#10b981" strokeWidth={2} />
                        <Line type="monotone" dataKey="Vendor" stroke="#f59e0b" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Timeline of Tuning Events */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Tuning Timeline</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                    {tuningHistory.map((entry, idx) => (
                        <button
                            key={entry._id}
                            onClick={() => setSelectedEntry(entry)}
                            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${selectedEntry?._id === entry._id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                        >
                            <div className="flex items-start gap-3">
                                <Zap className={`${getConfidenceColor(entry.overallConfidence)} flex-shrink-0 mt-1`} size={20} />
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="font-semibold text-gray-900">Auto-Tuning #{idx + 1}</p>
                                        <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${getConfidenceColor(entry.overallConfidence)}`}>
                                            {entry.overallConfidence}% Confidence
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        {new Date(entry.timestamp).toLocaleDateString()}{' '}
                                        {new Date(entry.timestamp).toLocaleTimeString()}
                                    </p>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Analyzed {entry.divergencesAnalyzed} divergences • {entry.patterns.length} patterns detected
                                    </p>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Detailed Entry View */}
            {selectedEntry && (
                <div className="space-y-4">
                    {/* Patterns Detected */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h4 className="text-lg font-bold text-gray-900 mb-4">Patterns Detected</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {selectedEntry.patterns.map((pattern, idx) => (
                                <div
                                    key={idx}
                                    className={`p-4 rounded-lg border ${getConfidenceBgColor(pattern.confidence)}`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <p className="font-semibold text-gray-900 capitalize">{pattern.type}</p>
                                        <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${getConfidenceColor(pattern.confidence)}`}>
                                            {pattern.confidence}%
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-700">{pattern.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Weight Changes */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h4 className="text-lg font-bold text-gray-900 mb-4">Weight Adjustments</h4>
                        <div className="space-y-3">
                            {Object.entries(selectedEntry.newWeights).map(([key, newValue]) => {
                                const oldValue = selectedEntry.previousWeights[key as keyof typeof selectedEntry.previousWeights];
                                const change = newValue - oldValue;
                                const isIncrease = change > 0;

                                return (
                                    <div key={key} className="p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="font-semibold text-gray-900 capitalize">
                                                {key === 'technical' ? 'Technical' : key === 'delivery' ? 'Delivery' : key.charAt(0).toUpperCase() + key.slice(1)}
                                            </p>
                                            <div className="flex gap-3 items-center">
                                                <div className="text-right">
                                                    <p className="text-sm text-gray-600">{oldValue}% → {newValue}%</p>
                                                    <p className={`text-sm font-bold ${isIncrease ? 'text-green-600' : 'text-red-600'}`}>
                                                        {isIncrease ? '+' : ''}{change}%
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full ${isIncrease ? 'bg-green-500' : 'bg-red-500'}`}
                                                style={{ width: `${(newValue / 100) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Reasoning */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                        <div className="flex gap-3">
                            <CheckCircle className="text-blue-600 flex-shrink-0" size={24} />
                            <div>
                                <p className="font-semibold text-gray-900 mb-2">Why These Changes</p>
                                <p className="text-gray-700 text-sm">{selectedEntry.reasoning}</p>
                            </div>
                        </div>
                    </div>

                    {/* Summary Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white rounded-lg shadow p-4">
                            <p className="text-sm text-gray-600 mb-1">Divergences Analyzed</p>
                            <p className="text-2xl font-bold text-blue-600">{selectedEntry.divergencesAnalyzed}</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-4">
                            <p className="text-sm text-gray-600 mb-1">Overall Confidence</p>
                            <p className="text-2xl font-bold text-blue-600">{selectedEntry.overallConfidence}%</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-4">
                            <p className="text-sm text-gray-600 mb-1">Tuning Date</p>
                            <p className="text-sm font-bold text-gray-900">
                                {new Date(selectedEntry.timestamp).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Info Box */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <div className="flex gap-3">
                    <AlertCircle className="text-indigo-600 flex-shrink-0" size={20} />
                    <div className="text-sm text-indigo-900">
                        <p className="font-semibold mb-1">Auto-Tuning Explained</p>
                        <p>
                            When the system detects 5+ divergences with 65%+ confidence, it automatically adjusts evaluation weights
                            to better match your preferences. Each tuning is reversible and tracked for transparency.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TuningHistoryViewer;
