const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const db = require('../models');

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
    try {
        // Initialize default values
        let totalAssets = 0;
        let activeUsers = 0;
        let pendingRequests = 0;

        try {
            // Get total assets count
            if (db.sequelize && db.sequelize.models.Asset) {
                totalAssets = await db.Asset.count();
            }
        } catch (error) {
            console.warn('Could not fetch assets count:', error.message);
        }
        
        try {
            // Get active users count (users with isActive = true if the column exists, otherwise count all users)
            if (db.sequelize && db.sequelize.models.User) {
                const queryInterface = db.sequelize.getQueryInterface();
                const tableDescription = await queryInterface.describeTable('Users');
                
                if (tableDescription.isActive) {
                    activeUsers = await db.User.count({
                        where: { isActive: true }
                    });
                } else {
                    // If isActive column doesn't exist, count all users as active
                    activeUsers = await db.User.count();
                }
            }
        } catch (error) {
            console.warn('Could not fetch active users count:', error.message);
            // If there's an error, just count all users
            if (db.sequelize && db.sequelize.models.User) {
                activeUsers = await db.User.count();
            }
        }
        
        try {
            // Get pending requests count
            if (db.sequelize && db.sequelize.models.Request) {
                pendingRequests = await db.Request.count({
                    where: { status: 'pending' }
                });
            }
        } catch (error) {
            console.warn('Could not fetch pending requests count:', error.message);
        }
        
        res.json({
            success: true,
            data: {
                totalAssets,
                activeUsers,
                pendingRequests
            }
        });
        
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch dashboard statistics',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;
