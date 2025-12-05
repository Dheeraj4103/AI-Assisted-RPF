import { Router } from 'express';
import { getAllRFPs, createRFP, getQuotations, evaluateRFP, getEvaluationResults, submitFeedback, getTuningHistory, getAnalytics, addQuotation, updateRFP, sendRFPToVendors, receiveVendorResponse } from '../controllers/evaluationController';

const router = Router();

/**
 * Evaluation Routes
 */

// GET /api/rfps - Get all RFPs
router.get('/', getAllRFPs);

// POST /api/rfps - Create a new RFP
router.post('/', createRFP);

// PATCH /api/rfps/:rfpId - Update an RFP
router.patch('/:rfpId', updateRFP);

// GET /api/rfps/:rfpId/quotations - Get quotations for an RFP
router.get('/:rfpId/quotations', getQuotations);

// POST /api/rfps/:rfpId/quotations - Add a quotation to an RFP
router.post('/:rfpId/quotations', addQuotation);

// POST /api/rfps/:rfpId/send-to-vendors - Send RFP to vendors
router.post('/:rfpId/send-to-vendors', sendRFPToVendors);

// POST /api/rfps/:rfpId/receive-vendor-response - Receive vendor email response
router.post('/:rfpId/receive-vendor-response', receiveVendorResponse);

// POST /api/rfps/:rfpId/evaluate - Run evaluation
router.post('/:rfpId/evaluate', evaluateRFP);

// GET /api/rfps/:rfpId/evaluation-results - Get results
router.get('/:rfpId/evaluation-results', getEvaluationResults);

// POST /api/rfps/:rfpId/feedback - Submit feedback
router.post('/:rfpId/feedback', submitFeedback);

// GET /api/rfps/:rfpId/tuning-history - Get tuning history
router.get('/:rfpId/tuning-history', getTuningHistory);

// GET /api/rfps/:rfpId/analytics - Get analytics
router.get('/:rfpId/analytics', getAnalytics);

export default router;

