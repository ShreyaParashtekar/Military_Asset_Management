const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const db = require('../models');

// @route   POST /api/assets
// @desc    Create a new asset
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { name, type, description, status = 'available' } = req.body;
        
        // Validate input
        if (!name || !type) {
            return res.status(400).json({
                success: false,
                error: 'Name and type are required'
            });
        }

        // Create the asset
        const asset = await db.Asset.create({
            name,
            type,
            description,
            status,
            // Add the user who created the asset
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            data: asset
        });
        
    } catch (error) {
        console.error('Error creating asset:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create asset',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   GET /api/assets
// @desc    Get all assets with pagination, search, and filtering
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        const type = req.query.type;
        const status = req.query.status;

        // Build the where clause
        const whereClause = {};
        
        if (search) {
            whereClause[db.Sequelize.Op.or] = [
                { name: { [db.Sequelize.Op.iLike]: `%${search}%` } },
                { description: { [db.Sequelize.Op.iLike]: `%${search}%` } }
            ];
        }
        
        if (type) {
            whereClause.type = type;
        }
        
        if (status) {
            whereClause.status = status;
        }

        // Get total count and paginated results
        const { count, rows } = await db.Asset.findAndCountAll({
            where: whereClause,
            order: [['createdAt', 'DESC']],
            limit,
            offset,
            include: [
                {
                    model: db.User,
                    as: 'creator',
                    attributes: ['id', 'username', 'email']
                }
            ]
        });

        res.json({
            success: true,
            data: {
                assets: rows,
                total: count,
                page,
                totalPages: Math.ceil(count / limit)
            }
        });
        
    } catch (error) {
        console.error('Error fetching assets:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch assets',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   GET /api/assets/:id
// @desc    Get a single asset by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const asset = await db.Asset.findByPk(req.params.id, {
            include: [
                {
                    model: db.User,
                    as: 'creator',
                    attributes: ['id', 'username', 'email']
                }
            ]
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                error: 'Asset not found'
            });
        }

        res.json({
            success: true,
            data: asset
        });
        
    } catch (error) {
        console.error('Error fetching asset:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch asset',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   PUT /api/assets/:id
// @desc    Update an asset
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        const { name, type, description, status } = req.body;
        
        const asset = await db.Asset.findByPk(req.params.id);
        
        if (!asset) {
            return res.status(404).json({
                success: false,
                error: 'Asset not found'
            });
        }

        // Check if the user is the creator or an admin
        if (asset.createdBy !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to update this asset'
            });
        }

        // Update the asset
        const updatedAsset = await asset.update({
            name: name || asset.name,
            type: type || asset.type,
            description: description !== undefined ? description : asset.description,
            status: status || asset.status
        });

        res.json({
            success: true,
            data: updatedAsset
        });
        
    } catch (error) {
        console.error('Error updating asset:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update asset',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   DELETE /api/assets/:id
// @desc    Delete an asset
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const asset = await db.Asset.findByPk(req.params.id);
        
        if (!asset) {
            return res.status(404).json({
                success: false,
                error: 'Asset not found'
            });
        }

        // Check if the user is the creator or an admin
        if (asset.createdBy !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to delete this asset'
            });
        }

        // Delete the asset
        await asset.destroy();

        res.json({
            success: true,
            message: 'Asset deleted successfully'
        });
        
    } catch (error) {
        console.error('Error deleting asset:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete asset',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;
