import expressAsyncHandler from 'express-async-handler';
import Request from '../models/request.js';
import FoodDonation from '../models/foodDonation.js';

// @route   POST /api/requests
// @desc    Create a food request/claim on an available donation
// @access  Protected (NGO only)
export const createRequest = expressAsyncHandler(async (req, res) => {
    const { donation, deliveryDetails } = req.body;

    const donationDoc = await FoodDonation.findById(donation);
    if (!donationDoc) {
        return res.status(404).json({ success: false, message: "Donation not found" });
    }

    if (donationDoc.status !== 'Available') {
        return res.status(400).json({ success: false, message: "This donation is no longer available" });
    }

    const request = await Request.create({
        ngo: req.user._id,
        donation,
        deliveryDetails
        // requestStatus defaults to 'Pending' from the schema
    });

    // As soon as an NGO claims it, mark the donation as "Accepted" so other
    // NGOs no longer see it in the available list.
    donationDoc.status = 'Accepted';
    await donationDoc.save();

    res.status(201).json({
        success: true,
        message: "Food request created successfully",
        request
    });
});

// @route   GET /api/requests          -> get ALL requests
// @route   GET /api/requests/:id      -> get ONE request by id
// @desc    Combined "read" endpoint - id is optional.
//          Admin sees everything; NGO/Donor see only requests relevant to them.
// @access  Protected
export const getRequests = expressAsyncHandler(async (req, res) => {
    // If an :id was given in the URL, return just that one request
    if (req.params.id) {
        const request = await Request.findById(req.params.id)
            .populate('ngo', 'name email')
            .populate('donation');

        if (!request) {
            return res.status(404).json({ success: false, message: "Request not found" });
        }

        // Simple ownership check: only the NGO who made it, the donor it belongs
        // to, or an Admin should be able to view it.
        const isOwner = request.ngo._id.toString() === req.user._id.toString();
        const isDonor = request.donation.donor.toString() === req.user._id.toString();

        if (!isOwner && !isDonor && req.user.role !== 'Admin') {
            return res.status(403).json({ success: false, message: "You are not authorized to view this request" });
        }

        return res.status(200).json({ success: true, request });
    }

    // Otherwise return the list. Admins can see every request; NGOs only
    // see the ones they made themselves.
    const filter = req.user.role === 'Admin' ? {} : { ngo: req.user._id };

    const requests = await Request.find(filter)
        .populate('ngo', 'name email')
        .populate('donation', 'foodItems quantity status pickupAddress')
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: requests.length,
        requests
    });
});

// @route   PUT /api/requests/:id
// @desc    Update a request's status (e.g., Accepted, Rejected, Delivered)
// @access  Protected
export const updateRequestStatus = expressAsyncHandler(async (req, res) => {
    const { requestStatus } = req.body;

    const validStatuses = ['Pending', 'Accepted', 'Rejected', 'Delivered'];
    if (!validStatuses.includes(requestStatus)) {
        return res.status(400).json({ success: false, message: "Invalid request status" });
    }

    const request = await Request.findById(req.params.id).populate('donation');
    if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
    }

    request.requestStatus = requestStatus;
    await request.save();

    // Keep the linked donation's status in sync with the request's outcome:
    // - "Delivered" request -> donation is fully Delivered
    // - "Rejected" request  -> donation goes back to Available for other NGOs
    if (requestStatus === 'Delivered') {
        request.donation.status = 'Delivered';
        await request.donation.save();
    } else if (requestStatus === 'Rejected') {
        request.donation.status = 'Available';
        await request.donation.save();
    }

    res.status(200).json({
        success: true,
        message: "Request status updated successfully",
        request
    });
});

// @route   DELETE /api/requests/:id
// @desc    Delete/cancel a request
// @access  Protected (the NGO who made it, or Admin)
export const deleteRequest = expressAsyncHandler(async (req, res) => {
    const request = await Request.findById(req.params.id).populate('donation');

    if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.ngo.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
        return res.status(403).json({ success: false, message: "You can only delete your own requests" });
    }

    // If the request is cancelled, free up the donation again so other
    // NGOs can claim it (unless it was already Delivered/finalized).
    if (request.donation && request.donation.status === 'Accepted') {
        request.donation.status = 'Available';
        await request.donation.save();
    }

    await request.deleteOne();

    res.status(200).json({ success: true, message: "Request deleted successfully" });
});
