import expressAsyncHandler from 'express-async-handler';
import User from '../models/user.js';
import FoodDonation from '../models/foodDonation.js';
import Request from '../models/request.js';

// @route   GET /api/admin/overview
// @desc    Admin-only endpoint that returns EVERYTHING in the system at once:
//          all users, all donations, and all requests. Useful for an admin
//          dashboard screen that needs the full picture in one call.
// @access  Protected (Admin only)
export const getOverview = expressAsyncHandler(async (req, res) => {
    // Run all three queries at the same time instead of one after another -
    // this is faster since they don't depend on each other.
    const [users, donations, requests] = await Promise.all([
        User.find().select('-password').sort({ createdAt: -1 }),
        FoodDonation.find().populate('donor', 'name email role').sort({ createdAt: -1 }),
        Request.find().populate('ngo', 'name email').populate('donation', 'foodItems status').sort({ createdAt: -1 })
    ]);

    res.status(200).json({
        success: true,
        counts: {
            totalUsers: users.length,
            totalDonations: donations.length,
            totalRequests: requests.length
        },
        users,
        donations,
        requests
    });
});
