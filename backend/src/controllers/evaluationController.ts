import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { RFP } from '../models/RFP';
import { Quotation } from '../models/Quotation';
import { EvaluationWeights } from '../models/EvaluationWeights';
import { Vendor } from '../models/Vendor';
import { PromptTuningLog } from '../models/PromptTuningLog';
import { EvaluationEngine } from '../services/evaluation/EvaluationEngine';
import { EvaluationFeedback } from '../models/EvaluationFeedback';
import { EvaluationResult } from '../models/EvaluationResult';
import emailService from '../services/ai/emailService';

require('dotenv').config();

const geminiApiKey = process.env.GEMINI_API_KEY || '';
const evaluationEngine = new EvaluationEngine(geminiApiKey);

/**
 * GET /api/rfps
 * Get all RFPs
 */
export const getAllRFPs = async (req: Request, res: Response): Promise<void> => {
    try {
        const rfps = await RFP.find().populate('organizationId');
        res.json({
            success: true,
            data: rfps
        });
    } catch (error) {
        console.error('Error fetching RFPs:', error);
        res.status(500).json({
            error: 'Failed to fetch RFPs',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * GET /api/rfps/:rfpId/quotations
 * Get all quotations for an RFP
 */
export const getQuotations = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;

        const quotations = await Quotation.find({ rfpId }).populate('vendorId');

        res.json({
            success: true,
            data: quotations
        });
    } catch (error) {
        console.error('Error fetching quotations:', error);
        res.status(500).json({
            error: 'Failed to fetch quotations',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * POST /api/rfps/:rfpId/evaluate
 * Run evaluation for all quotations in an RFP
 */
export const evaluateRFP = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;

        // Get RFP
        const rfp = await RFP.findById(rfpId);
        if (!rfp) {
            res.status(404).json({ error: 'RFP not found' });
            return;
        }

        // Get all quotations
        const quotations = await Quotation.find({ rfpId });
        if (quotations.length === 0) {
            res.status(400).json({ error: 'No quotations found for this RFP' });
            return;
        }

        // Get evaluation weights
        let weights = await EvaluationWeights.findOne({ rfpId });
        if (!weights) {
            weights = await EvaluationWeights.findOne({
                organizationId: rfp.organizationId,
                isDefault: true
            });
        }

        if (!weights) {
            // Use defaults
            weights = await EvaluationWeights.create({
                organizationId: rfp.organizationId,
                technicalCompliance: 40,
                price: 30,
                deliverySupport: 15,
                vendorExperience: 15,
                isDefault: true,
                source: 'Manual'
            });
        }

        // Get vendor ratings
        const vendors = await Vendor.find({ _id: { $in: quotations.map((q) => q.vendorId) } });
        const vendorRatings = new Map(vendors.map((v) => [v._id.toString(), v.historicalRating]));

        // Run evaluation
        const evaluation = await evaluationEngine.evaluateQuotations(
            rfp,
            quotations,
            {
                technical: weights.technicalCompliance,
                price: weights.price,
                delivery: weights.deliverySupport,
                vendor: weights.vendorExperience
            },
            1,
            vendorRatings
        );

        // Save results
        await evaluationEngine.saveEvaluationResults(
            evaluation,
            {
                technical: weights.technicalCompliance,
                price: weights.price,
                delivery: weights.deliverySupport,
                vendor: weights.vendorExperience
            }
        );

        // Update RFP status
        rfp.status = 'Evaluated';
        await rfp.save();

        console.log('Evaluation Results:', evaluation);

        res.json({
            success: true,
            evaluation,
            recommendation: evaluationEngine.getRecommendationExplanation(evaluation)
        });
    } catch (error) {
        console.error('Error evaluating RFP:', error);
        res.status(500).json({
            error: 'Evaluation failed',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * GET /api/rfps/:rfpId/evaluation-results
 * Get evaluation results for an RFP
 */
export const getEvaluationResults = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;

        // Fetch evaluation results (most recent rankings) for this RFP
        const results = await EvaluationResult.find({ rfpId })
            .sort({ rank: 1 })
            .populate({ path: 'quotationId', populate: { path: 'vendorId' } });

        if (!results || results.length === 0) {
            res.json({ success: true, data: [] });
            return;
        }

        // Map results to frontend-friendly shape
        const mapped = results.map((r: any) => {
            const weights = r.weights || { technical: 0, price: 0, delivery: 0, vendor: 0 };
            const scores = r.scores || { technical: 0, price: 0, delivery: 0, vendor: 0 };
            const quotation: any = r.quotationId || {};
            const vendorName = (quotation && quotation.vendorId && quotation.vendorId.name) || 'Unknown';
            const quotationId = (quotation && quotation._id) ? quotation._id : r.quotationId;

            return {
                quotationId,
                vendorName,
                scores,
                finalScore: r.finalScore ?? 0,
                rank: r.rank ?? 0,
                reasoning: r.reasoning || '',
                weights: {
                    technical: weights.technical ?? 0,
                    price: weights.price ?? 0,
                    delivery: weights.delivery ?? 0,
                    vendor: weights.vendor ?? 0
                }
            };
        });

        res.json({ success: true, data: mapped });
    } catch (error) {
        console.error('Error fetching results:', error);
        res.status(500).json({
            error: 'Failed to fetch results',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * POST /api/rfps/:rfpId/feedback
 * Submit user feedback for an evaluation
 */
export const submitFeedback = async (_req: Request, res: Response): Promise<void> => {
    try {
        const { aiRecommendedQuotationId, userSelectedQuotationId, userFeedback } = _req.body;

        // Validate input
        if (!aiRecommendedQuotationId || !userSelectedQuotationId || !userFeedback) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }

        // This will be handled by PromptTuner service (Phase 2B)
        res.json({
            success: true,
            message: 'Feedback recorded. System will analyze for patterns...'
        });
    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({
            error: 'Failed to submit feedback',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * GET /api/rfps/:rfpId/tuning-history
 * Get tuning history and logs for an RFP
 */
export const getTuningHistory = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;

        const tuningLogs = await PromptTuningLog.find({ rfpId })
            .populate('previousWeightsId')
            .populate('newWeightsId')
            .sort({ adjustedAt: -1 });

        res.json({
            success: true,
            data: tuningLogs || []
        });
    } catch (error) {
        console.error('Error fetching tuning history:', error);
        res.status(500).json({
            error: 'Failed to fetch tuning history',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * GET /api/rfps/:rfpId/analytics
 * Get analytics and statistics for an RFP
 */
export const getAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;

        // Get feedback count
        const feedbackCount = await EvaluationFeedback.countDocuments({ rfpId });

        // Get tuning logs count
        const tuningLogsCount = await PromptTuningLog.countDocuments({ rfpId });

        // Get latest tuning log
        const latestTuningLog = await PromptTuningLog.findOne({ rfpId })
            .sort({ adjustedAt: -1 });

        // Get all quotations for this RFP
        const quotations = await Quotation.find({ rfpId });

        res.json({
            success: true,
            data: {
                feedbackCount,
                tuningLogsCount,
                quotationCount: quotations.length,
                latestTuningLog,
                summary: {
                    totalFeedback: feedbackCount,
                    totalTuningIterations: tuningLogsCount,
                    averageConfidence: latestTuningLog?.confidenceScore || 0,
                    patternsIdentified: latestTuningLog?.patterns?.length || 0
                }
            }
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({
            error: 'Failed to fetch analytics',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * POST /api/rfps
 * Create a new RFP
 */
export const createRFP = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title, description, budget, deadline, items, requirements, organizationId } = req.body;

        // Validate required fields
        if (!title || !description) {
            res.status(400).json({ error: 'Title and description are required' });
            return;
        }

        // Create new RFP
        const newRFP = new RFP({
            title,
            description,
            budget: budget || 0,
            deadline: deadline || new Date(Date.now() + 86400000 * 30).toISOString(),
            items: items || [],
            mandatoryRequirements: requirements || [],
            preferredRequirements: requirements || [],
            organizationId: organizationId || '000000000000000000000001',
            status: 'Draft',
            createdAt: new Date(),
            updatedAt: new Date()
        });

        const savedRFP = await newRFP.save();

        res.status(201).json({
            success: true,
            data: savedRFP
        });
    } catch (error) {
        console.error('Error creating RFP:', error);
        res.status(500).json({
            error: 'Failed to create RFP',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * POST /api/rfps/:rfpId/quotations
 * Add a quotation to an RFP
 */
export const addQuotation = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;
        const { vendorId, rawContent, extractedData } = req.body;

        // Validate required fields
        if (!vendorId || !rawContent || !extractedData) {
            res.status(400).json({ error: 'vendorId, rawContent, and extractedData are required' });
            return;
        }

        // Check if vendor exists, if not create one (for manual entry)
        let finalVendorId = vendorId;
        if (vendorId === '000000000000000000000000' || !mongoose.Types.ObjectId.isValid(vendorId)) {
            // Try to find vendor by name or create new
            const vendorName = req.body.vendorName || 'Unknown Vendor';
            let vendor = await Vendor.findOne({ name: vendorName });
            if (!vendor) {
                vendor = await Vendor.create({
                    organizationId: '507f1f77bcf86cd799439011', // Default org ID
                    name: vendorName,
                    email: `contact@${vendorName.replace(/\s+/g, '').toLowerCase()}.com`,
                    contactPerson: 'Sales Rep',
                    phone: 'N/A',
                    historicalRating: 3.0,
                    certifications: [],
                    pastProjectsCount: 0,
                    averageDeliveryTime: 10
                });
            }
            finalVendorId = vendor._id;
        }

        // Create new quotation
        const newQuotation = new Quotation({
            rfpId,
            vendorId: finalVendorId,
            rawContent,
            extractedData,
            status: 'Submitted'
        });

        const savedQuotation = await newQuotation.save();

        res.status(201).json({
            success: true,
            data: savedQuotation
        });
    } catch (error) {
        console.error('Error adding quotation:', error);
        res.status(500).json({
            error: 'Failed to add quotation',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * PATCH /api/rfps/:rfpId
 * Update an RFP
 */
export const updateRFP = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;
        const updates = req.body;

        const updatedRFP = await RFP.findByIdAndUpdate(rfpId, updates, { new: true, runValidators: true });

        if (!updatedRFP) {
            res.status(404).json({ error: 'RFP not found' });
            return;
        }

        res.json({
            success: true,
            data: updatedRFP
        });
    } catch (error) {
        console.error('Error updating RFP:', error);
        res.status(500).json({
            error: 'Failed to update RFP',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * POST /api/rfps/:rfpId/send-to-vendors
 * Send RFP to selected vendors via email
 */
export const sendRFPToVendors = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;
        const { vendorIds } = req.body;

        // Get RFP
        const rfp = await RFP.findById(rfpId);
        if (!rfp) {
            res.status(404).json({ error: 'RFP not found' });
            return;
        }

        // Get vendors
        const vendors = await Vendor.find({ _id: { $in: vendorIds } });
        if (vendors.length === 0) {
            res.status(400).json({ error: 'No vendors found for the provided IDs' });
            return;
        }

        // Send emails
        const { success, results } = await emailService.sendRFPToVendors(rfp, vendors);

        // Update RFP status
        rfp.status = 'Published';
        await rfp.save();

        res.json({
            success,
            message: success ? 'RFP sent to all vendors' : 'Some vendors received the RFP, but some failed',
            results
        });
    } catch (error) {
        console.error('Error sending RFP to vendors:', error);
        res.status(500).json({
            error: 'Failed to send RFP to vendors',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * POST /api/rfps/:rfpId/receive-vendor-response
 * Receive and parse vendor email response (webhook endpoint)
 * Can be called by email service or manually for testing
 */
export const receiveVendorResponse = async (req: Request, res: Response): Promise<void> => {
    try {
        const { rfpId } = req.params;
        const { vendorId, emailContent, senderEmail } = req.body;

        // Validate input
        if (!vendorId || !emailContent) {
            res.status(400).json({ error: 'vendorId and emailContent are required' });
            return;
        }

        // Get RFP and Vendor
        const rfp = await RFP.findById(rfpId);
        if (!rfp) {
            res.status(404).json({ error: 'RFP not found' });
            return;
        }

        const vendor = await Vendor.findById(vendorId);
        if (!vendor) {
            res.status(404).json({ error: 'Vendor not found' });
            return;
        }

        // Parse email content (AI-powered parsing would happen in a service)
        // For now, store raw content as a quotation
        const extractedData = {
            totalPrice: 0, // Would be extracted by AI
            deliveryTimeDays: 0,
            warrantyMonths: 0,
            paymentTerms: 'Parsed from email response',
            technicalComplianceScore: 0,
            notes: ''
        };

        // Create quotation from vendor response
        const quotation = new Quotation({
            rfpId,
            vendorId,
            rawContent: emailContent,
            extractedData,
            status: 'Submitted'
        });

        const savedQuotation = await quotation.save();

        res.status(201).json({
            success: true,
            message: 'Vendor response received and stored',
            data: {
                quotationId: savedQuotation._id,
                vendorName: vendor.name,
                receivedAt: new Date()
            }
        });
    } catch (error) {
        console.error('Error receiving vendor response:', error);
        res.status(500).json({
            error: 'Failed to receive vendor response',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

