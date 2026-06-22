import expressAsyncHandler from 'express-async-handler';
import Analytics from '../models/analytics.js';
import FoodDonation from '../models/foodDonation.js';

// @route   GET /api/analytics/summary
// @desc    Get overall stats for the dashboard (total waste saved, active donations, etc.)
// @access  Public (could be restricted to Admin if you prefer)
export const getSummary = expressAsyncHandler(async (req, res) => {
    // Add up every logged entry to get lifetime totals.
    // aggregate() with $group is just MongoDB's way of doing SUM() across all documents.
    const totals = await Analytics.aggregate([
        {
            $group: {
                _id: null,
                totalWasteSavedKg: { $sum: '$wasteSavedKg' },
                totalDonationsLogged: { $sum: '$totalDonations' }
            }
        }
    ]);

    const totalActiveDonations = await FoodDonation.countDocuments({ status: 'Available' });
    const totalDeliveredDonations = await FoodDonation.countDocuments({ status: 'Delivered' });

    res.status(200).json({
        success: true,
        summary: {
            totalWasteSavedKg: totals[0]?.totalWasteSavedKg || 0,
            totalDonationsLogged: totals[0]?.totalDonationsLogged || 0,
            totalActiveDonations,
            totalDeliveredDonations
        }
    });
});

// @route   POST /api/analytics/log
// @desc    Log a new waste reduction entry (simple manual tracking)
// @access  Protected (typically Admin, but kept open to any logged-in user here)
export const createLog = expressAsyncHandler(async (req, res) => {
    const { wasteSavedKg, totalDonations, note } = req.body;

    const log = await Analytics.create({
        wasteSavedKg,
        totalDonations: totalDonations || 1, // defaults to 1 if not given
        note
        // date defaults to "now" from the schema
    });

    res.status(201).json({
        success: true,
        message: "Analytics entry logged successfully",
        log
    });
});
