import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Send, AlertCircle } from 'lucide-react';

interface FeedbackFormProps {
    rfpId: string;
    aiRecommendedQuotation: {
        quotationId: string;
        vendorName: string;
        finalScore: number;
    };
    userSelectedQuotation?: {
        quotationId: string;
        vendorName: string;
        finalScore: number;
    };
    onSubmit: (feedback: {
        rfpId: string;
        aiRecommendedQuotationId: string;
        userSelectedQuotationId: string;
        divergenceScore: number;
        userFeedback: string;
        agreedWithAI: boolean;
    }) => Promise<void>;
    isLoading?: boolean;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({
    rfpId,
    aiRecommendedQuotation,
    userSelectedQuotation,
    onSubmit,
    isLoading = false
}) => {
    const [feedback, setFeedback] = useState('');
    const [agreedWithAI, setAgreedWithAI] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const divergenceScore = userSelectedQuotation && !agreedWithAI
        ? Math.abs(aiRecommendedQuotation.finalScore - (userSelectedQuotation.finalScore || 0))
        : 0;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!userSelectedQuotation) {
            setError('Please select a quotation first.');
            return;
        }

        if (!feedback.trim()) {
            setError('Please provide feedback explaining your selection.');
            return;
        }

        try {
            setSubmitLoading(true);
            await onSubmit({
                rfpId,
                aiRecommendedQuotationId: aiRecommendedQuotation.quotationId,
                userSelectedQuotationId: userSelectedQuotation.quotationId,
                divergenceScore,
                userFeedback: feedback,
                agreedWithAI
            });
            setSubmitted(true);
            setFeedback('');
            setTimeout(() => setSubmitted(false), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to submit feedback');
        } finally {
            setSubmitLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Evaluation Feedback</h2>

            {/* AI Recommendation */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                    <ThumbsUp className="text-blue-600 flex-shrink-0" size={20} />
                    <div>
                        <p className="font-semibold text-gray-900 mb-1">AI Recommendation</p>
                        <p className="text-gray-700">
                            <span className="font-medium">{aiRecommendedQuotation.vendorName}</span>
                            {' '}(Score: {aiRecommendedQuotation.finalScore}/100)
                        </p>
                    </div>
                </div>
            </div>

            {/* User Agreement Selection */}
            <div className="mb-6">
                <p className="font-semibold text-gray-900 mb-3">Do you agree with this recommendation?</p>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={() => setAgreedWithAI(true)}
                        className={`p-4 rounded-lg border-2 font-medium transition-colors ${agreedWithAI
                                ? 'border-green-500 bg-green-50 text-green-900'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                            }`}
                    >
                        <ThumbsUp size={20} className="mx-auto mb-2" />
                        Yes, I Agree
                    </button>
                    <button
                        onClick={() => setAgreedWithAI(false)}
                        className={`p-4 rounded-lg border-2 font-medium transition-colors ${!agreedWithAI
                                ? 'border-red-500 bg-red-50 text-red-900'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                            }`}
                    >
                        <ThumbsDown size={20} className="mx-auto mb-2" />
                        No, I Disagree
                    </button>
                </div>
            </div>

            {/* Divergence Information */}
            {!agreedWithAI && userSelectedQuotation && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <div className="flex gap-3">
                        <AlertCircle className="text-yellow-600 flex-shrink-0" size={20} />
                        <div>
                            <p className="font-semibold text-yellow-900 mb-1">You Selected</p>
                            <p className="text-yellow-800 mb-2">
                                <span className="font-medium">{userSelectedQuotation.vendorName}</span>
                                {' '}(Score: {userSelectedQuotation.finalScore}/100)
                            </p>
                            <p className="text-sm text-yellow-800">
                                <span className="font-semibold">Divergence Score:</span> {divergenceScore.toFixed(1)} points
                            </p>
                            <p className="text-xs text-yellow-700 mt-2">
                                This divergence helps the system learn your preferences for future evaluations.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Feedback Text */}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="feedback" className="block text-sm font-medium text-gray-900 mb-2">
                        {agreedWithAI
                            ? 'Why did you agree with the AI recommendation?'
                            : 'Why do you prefer a different quotation?'}
                    </label>
                    <textarea
                        id="feedback"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder={agreedWithAI
                            ? 'e.g., The recommended vendor has excellent past performance and the price is competitive...'
                            : 'e.g., While the AI recommendation was good, we have an existing relationship with this vendor and they offered better support...'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        rows={4}
                        disabled={submitLoading}
                    />
                    <p className="mt-1 text-sm text-gray-600">{feedback.length}/200 characters</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
                        {error}
                    </div>
                )}

                {submitted && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
                        ✓ Feedback submitted successfully. Thank you!
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitLoading || isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    {submitLoading ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Submitting...
                        </>
                    ) : (
                        <>
                            <Send size={18} />
                            Submit Feedback
                        </>
                    )}
                </button>
            </form>

            {/* Info Box */}
            <div className="mt-6 bg-gray-50 rounded-lg p-4 text-sm text-gray-700">
                <p className="font-semibold text-gray-900 mb-2">How your feedback helps:</p>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>AI learns your decision patterns and priorities</li>
                    <li>After 5+ divergences, the system automatically adjusts evaluation weights</li>
                    <li>Future evaluations become more accurate and aligned with your preferences</li>
                    <li>System tracks confidence in adjustments to prevent unwanted changes</li>
                </ul>
            </div>
        </div>
    );
};

export default FeedbackForm;
