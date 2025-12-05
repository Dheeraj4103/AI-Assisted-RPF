import { Request, Response } from 'express';
import { Vendor } from '../models/Vendor';

/**
 * GET /api/vendors
 * Get all vendors
 */
export const getAllVendors = async (req: Request, res: Response): Promise<void> => {
    try {
        const vendors = await Vendor.find();
        res.json({
            success: true,
            data: vendors
        });
    } catch (error) {
        console.error('Error fetching vendors:', error);
        res.status(500).json({
            error: 'Failed to fetch vendors',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * GET /api/vendors/:vendorId
 * Get a specific vendor
 */
export const getVendor = async (req: Request, res: Response): Promise<void> => {
    try {
        const { vendorId } = req.params;
        const vendor = await Vendor.findById(vendorId);

        if (!vendor) {
            res.status(404).json({ error: 'Vendor not found' });
            return;
        }

        res.json({
            success: true,
            data: vendor
        });
    } catch (error) {
        console.error('Error fetching vendor:', error);
        res.status(500).json({
            error: 'Failed to fetch vendor',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * POST /api/vendors
 * Create a new vendor
 */
export const createVendor = async (req: Request, res: Response): Promise<void> => {
    try {
        const {
            organizationId,
            name,
            email,
            contactPerson,
            phone,
            website,
            historicalRating,
            certifications,
            pastProjectsCount,
            averageDeliveryTime
        } = req.body;

        // Validate required fields
        if (!name || !email || !contactPerson || !phone) {
            res.status(400).json({
                error: 'Missing required fields: name, email, contactPerson, phone'
            });
            return;
        }

        // Create new vendor
        const newVendor = new Vendor({
            organizationId: organizationId || '000000000000000000000001',
            name,
            email,
            contactPerson,
            phone,
            website,
            historicalRating: historicalRating || 3.0,
            certifications: certifications || [],
            pastProjectsCount: pastProjectsCount || 0,
            averageDeliveryTime: averageDeliveryTime || 30
        });

        const savedVendor = await newVendor.save();

        res.status(201).json({
            success: true,
            data: savedVendor
        });
    } catch (error) {
        console.error('Error creating vendor:', error);
        res.status(500).json({
            error: 'Failed to create vendor',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * PATCH /api/vendors/:vendorId
 * Update a vendor
 */
export const updateVendor = async (req: Request, res: Response): Promise<void> => {
    try {
        const { vendorId } = req.params;
        const updates = req.body;

        const updatedVendor = await Vendor.findByIdAndUpdate(vendorId, updates, {
            new: true,
            runValidators: true
        });

        if (!updatedVendor) {
            res.status(404).json({ error: 'Vendor not found' });
            return;
        }

        res.json({
            success: true,
            data: updatedVendor
        });
    } catch (error) {
        console.error('Error updating vendor:', error);
        res.status(500).json({
            error: 'Failed to update vendor',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

/**
 * DELETE /api/vendors/:vendorId
 * Delete a vendor
 */
export const deleteVendor = async (req: Request, res: Response): Promise<void> => {
    try {
        const { vendorId } = req.params;

        const deletedVendor = await Vendor.findByIdAndDelete(vendorId);

        if (!deletedVendor) {
            res.status(404).json({ error: 'Vendor not found' });
            return;
        }

        res.json({
            success: true,
            message: 'Vendor deleted successfully',
            data: deletedVendor
        });
    } catch (error) {
        console.error('Error deleting vendor:', error);
        res.status(500).json({
            error: 'Failed to delete vendor',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};
