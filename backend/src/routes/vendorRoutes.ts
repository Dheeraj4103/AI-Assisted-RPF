import { Router } from 'express';
import {
    getAllVendors,
    getVendor,
    createVendor,
    updateVendor,
    deleteVendor
} from '../controllers/vendorController';

const router = Router();

/**
 * Vendor Routes
 */

// GET /api/vendors - Get all vendors
router.get('/', getAllVendors);

// POST /api/vendors - Create a new vendor
router.post('/', createVendor);

// GET /api/vendors/:vendorId - Get a specific vendor
router.get('/:vendorId', getVendor);

// PATCH /api/vendors/:vendorId - Update a vendor
router.patch('/:vendorId', updateVendor);

// DELETE /api/vendors/:vendorId - Delete a vendor
router.delete('/:vendorId', deleteVendor);

export default router;
