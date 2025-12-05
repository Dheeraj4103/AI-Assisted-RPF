import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, DollarSign, Clock, Target, AlertCircle } from 'lucide-react';

interface AnalyticsData {
    totalEvaluations: number;
    totalDivergences: number;
    averageDivergence: number;
    tuningsApplied: number;
    averageConfidence: number;
    accuracyImprovement: number;
    estimatedCostSavings: number;
    decisionSpeedImprovement: number;
    evaluationAccuracy: Array<{
        week: string;
        beforeTuning: number;
        afterTuning: number;
    }>;
    costTrend: Array<{
        evaluation: string;
        budgetVsActual: number;
    }>;
    divergenceReasons: Array<{
        reason: string;
        count: number;
    }>;
}

interface AnalyticsDashboardProps {
    data: AnalyticsData;
    isLoading?: boolean;
}

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
    data,
    isLoading = false
}) => {
    if (isLoading) {
        return (
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="ml-3 text-gray-600">Loading analytics...</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="bg-white rounded-lg shadow p-6">
                <div className="text-center py-12 text-gray-500">
                    <AlertCircle size={32} className="mx-auto mb-3 text-gray-400" />
                    <p>No analytics available for this RFP.</p>
                    <p className="text-sm mt-2 text-gray-600">Run evaluations or collect feedback to generate analytics.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Evaluations */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow p-6 border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-blue-600 font-medium">Total Evaluations</p>
                            <p className="text-3xl font-bold text-blue-900 mt-2">{data.totalEvaluations}</p>
                        </div>
                        <Target className="text-blue-400" size={32} />
                    </div>
                </div>

                {/* Tunings Applied */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow p-6 border border-purple-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-purple-600 font-medium">Auto-Tunings Applied</p>
                            <p className="text-3xl font-bold text-purple-900 mt-2">{data.tuningsApplied}</p>
                            <p className="text-xs text-purple-700 mt-1">{data.averageConfidence}% avg confidence</p>
                        </div>
                        <TrendingUp className="text-purple-400" size={32} />
                    </div>
                </div>

                {/* Accuracy Improvement */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow p-6 border border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-green-600 font-medium">Accuracy Improvement</p>
                            <p className="text-3xl font-bold text-green-900 mt-2">+{data.accuracyImprovement}%</p>
                            <p className="text-xs text-green-700 mt-1">Post-tuning vs baseline</p>
                        </div>
                        <Target className="text-green-400" size={32} />
                    </div>
                </div>

                {/* Cost Savings */}
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg shadow p-6 border border-amber-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-amber-600 font-medium">Est. Cost Savings</p>
                            <p className="text-3xl font-bold text-amber-900 mt-2">${data.estimatedCostSavings}k</p>
                            <p className="text-xs text-amber-700 mt-1">From better selections</p>
                        </div>
                        <DollarSign className="text-amber-400" size={32} />
                    </div>
                </div>
            </div>

            {/* Accuracy Trend */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Evaluation Accuracy Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data.evaluationAccuracy}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="week" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="beforeTuning"
                            stroke="#ef4444"
                            strokeWidth={2}
                            name="Before Auto-Tuning"
                            dot={{ fill: '#ef4444' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="afterTuning"
                            stroke="#10b981"
                            strokeWidth={2}
                            name="After Auto-Tuning"
                            dot={{ fill: '#10b981' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
                <p className="text-sm text-gray-600 mt-3">
                    AI accuracy improved significantly after auto-tuning learned user preferences
                </p>
            </div>

            {/* Cost vs Budget */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Cost Analysis</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data.costTrend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="evaluation" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="budgetVsActual" fill="#8b5cf6" name="Budget vs Actual %" />
                    </BarChart>
                </ResponsiveContainer>
                <p className="text-sm text-gray-600 mt-3">
                    Values above 100% = cost savings. Better vendor selections achieved cost targets
                </p>
            </div>

            {/* Divergence Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Divergence Pie Chart */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Divergence Reasons</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={data.divergenceReasons}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ reason, value }) => `${reason}: ${value}`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="count"
                            >
                                {data.divergenceReasons.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Divergence Stats */}
                <div className="space-y-4">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Divergence Statistics</h3>

                        <div className="space-y-4">
                            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                <p className="text-sm text-blue-600 font-medium">Total Divergences</p>
                                <p className="text-2xl font-bold text-blue-900">{data.totalDivergences}</p>
                            </div>

                            <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                                <p className="text-sm text-indigo-600 font-medium">Average Divergence Score</p>
                                <p className="text-2xl font-bold text-indigo-900">{data.averageDivergence.toFixed(1)}</p>
                                <p className="text-xs text-indigo-700 mt-1">Points difference vs AI recommendation</p>
                            </div>

                            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                <p className="text-sm text-green-600 font-medium">Decision Speed Improvement</p>
                                <p className="text-2xl font-bold text-green-900">+{data.decisionSpeedImprovement}%</p>
                                <p className="text-xs text-green-700 mt-1">Faster evaluation rounds</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Insights Box */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg p-6">
                <div className="flex gap-4">
                    <AlertCircle className="text-indigo-600 flex-shrink-0" size={24} />
                    <div>
                        <p className="font-semibold text-gray-900 mb-2">Key Insights</p>
                        <ul className="text-sm text-gray-700 space-y-2">
                            <li>
                                ✓ System has learned from {data.totalDivergences} user decisions and applied {data.tuningsApplied} weight adjustments
                            </li>
                            <li>
                                ✓ Evaluation accuracy improved by {data.accuracyImprovement}% after auto-tuning kicked in
                            </li>
                            <li>
                                ✓ AI recommendations now match user preferences more closely (avg divergence: {data.averageDivergence.toFixed(1)} points)
                            </li>
                            <li>
                                ✓ Better selections saved approximately ${data.estimatedCostSavings}k through improved vendor matching
                            </li>
                            <li>
                                ✓ Evaluation cycles became {data.decisionSpeedImprovement}% faster as AI learned your priorities
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* How It Works */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">How Analytics Are Calculated</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="font-semibold text-gray-900 mb-2">Accuracy Improvement</p>
                        <p className="text-gray-700">
                            Measures how often AI's top recommendation matches user's selection. Improves as system learns preferences.
                        </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="font-semibold text-gray-900 mb-2">Cost Savings</p>
                        <p className="text-gray-700">
                            Tracks difference between recommended price and budget. Higher savings when AI learns cost-sensitive patterns.
                        </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="font-semibold text-gray-900 mb-2">Decision Speed</p>
                        <p className="text-gray-700">
                            Measures average time to finalize selection. Improves as AI recommendations become more aligned with preferences.
                        </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="font-semibold text-gray-900 mb-2">Divergence Score</p>
                        <p className="text-gray-700">
                            Absolute difference between AI recommendation and user selection. Lower scores indicate better AI alignment.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
