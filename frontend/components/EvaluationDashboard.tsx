import React from 'react';
import { TrendingUp, Award, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface EvaluationResult {
    quotationId: string;
    vendorName: string;
    scores: {
        technical: number;
        price: number;
        delivery: number;
        vendor: number;
    };
    finalScore: number;
    rank: number;
    reasoning: string;
    weights: {
        technical: number;
        price: number;
        delivery: number;
        vendor: number;
    };
}

interface EvaluationDashboardProps {
    results: EvaluationResult[];
    isLoading?: boolean;
    weights: {
        technical: number;
        price: number;
        delivery: number;
        vendor: number;
    };
}

export const EvaluationDashboard: React.FC<EvaluationDashboardProps> = ({
    results,
    isLoading = false,
    weights
}) => {
    if (isLoading) {
        return (
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="ml-3 text-gray-600">Running evaluation...</p>
                </div>
            </div>
        );
    }

    if (results.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-6">
                <div className="text-center py-12 text-gray-500">
                    <AlertCircle size={32} className="mx-auto mb-3 text-gray-400" />
                    <p>Run an evaluation to see results.</p>
                </div>
            </div>
        );
    }

    const chartData = results.map((r) => ({
        name: r.vendorName,
        Technical: r.scores.technical,
        Price: r.scores.price,
        Delivery: r.scores.delivery,
        Vendor: r.scores.vendor,
        Final: r.finalScore
    }));

    const topResult = results[0];
    const runner = results[1];

    return (
        <div className="space-y-6">
            {/* Top Recommendation */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6">
                <div className="flex items-start gap-4">
                    <Award className="text-blue-600 flex-shrink-0" size={32} />
                    <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Top Recommendation</h3>
                        <p className="text-2xl font-bold text-blue-600 mb-1">{topResult.vendorName}</p>
                        <p className="text-gray-700 mb-3">Score: <span className="font-semibold">{topResult.finalScore}/100</span></p>
                        <p className="text-sm text-gray-600">{topResult.reasoning}</p>
                        {runner && (
                            <p className="text-xs text-gray-600 mt-2">
                                Runner-up: {runner.vendorName} ({runner.finalScore}/100)
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Current Weights */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Current Evaluation Weights</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(weights).map(([key, value]) => (
                        <div key={key} className="text-center p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600 capitalize">
                                {key === 'technical' ? 'Technical' : key === 'delivery' ? 'Delivery' : key.charAt(0).toUpperCase() + key.slice(1)}
                            </p>
                            <p className="text-2xl font-bold text-blue-600">{value}%</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Score Breakdown Chart */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Dimensional Scores</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="Technical" fill="#8b5cf6" />
                        <Bar dataKey="Price" fill="#06b6d4" />
                        <Bar dataKey="Delivery" fill="#10b981" />
                        <Bar dataKey="Vendor" fill="#f59e0b" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Detailed Results Table */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Detailed Rankings</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Rank</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Vendor</th>
                                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Tech</th>
                                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Price</th>
                                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Delivery</th>
                                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Vendor</th>
                                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Final</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {results.map((result) => (
                                <tr
                                    key={result.quotationId}
                                    className={result.rank === 1 ? 'bg-blue-50' : ''}
                                >
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${result.rank === 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-900'
                                            }`}>
                                            {result.rank}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-medium text-gray-900">{result.vendorName}</td>
                                    <td className="px-4 py-3 text-center text-gray-900">{result.scores.technical}</td>
                                    <td className="px-4 py-3 text-center text-gray-900">{result.scores.price}</td>
                                    <td className="px-4 py-3 text-center text-gray-900">{result.scores.delivery}</td>
                                    <td className="px-4 py-3 text-center text-gray-900">{result.scores.vendor}</td>
                                    <td className="px-4 py-3 text-right">
                                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold">
                                            {result.finalScore}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Score Explanation */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-2">
                    <TrendingUp className="text-blue-600 flex-shrink-0" size={20} />
                    <div className="text-sm text-blue-900">
                        <p className="font-semibold mb-1">How Scores Are Calculated</p>
                        <p>Final Score = (Technical × {weights.technical}%) + (Price × {weights.price}%) + (Delivery × {weights.delivery}%) + (Vendor × {weights.vendor}%)</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EvaluationDashboard;
