import expressAsyncHandler from 'express-async-handler';
import FoodDonation from '../models/foodDonation.js';

// @route   POST /api/donations
// @desc    Create a new food donation
// @access  Protected (any logged-in user, typically a Donor)
export const createDonation = expressAsyncHandler(async (req, res) => {
    const { foodItems, quantity, quantityUnit, expiryDateTime, pickupAddress } = req.body;

    const donation = await FoodDonation.create({
        donor: req.user._id,       // taken from the logged-in user, not the request body
        foodItems,
        quantity,
        quantityUnit,
        expiryDateTime,
        pickupAddress
        // status defaults to 'Available' from the schema
    });

    res.status(201).json({
        success: true,
        message: "Donation created successfully",
        donation
    });
});

// @route   GET /api/donations          -> get ALL donations
// @route   GET /api/donations/:id      -> get ONE donation by id
// @desc    Combined "read" endpoint - id is optional
// @access  Public
export const getDonations = expressAsyncHandler(async (req, res) => {
    // If an :id was given in the URL, return just that one donation
    if (req.params.id) {
        const donation = await FoodDonation.findById(req.params.id)
            .populate('donor', 'name email phone');

        if (!donation) {
            return res.status(404).json({ success: false, message: "Donation not found" });
        }

        return res.status(200).json({ success: true, donation });
    }

    // Otherwise return the list. Allow optional filtering by status via
    // query string, e.g. /api/donations?status=Delivered
    // If no status is given, show only "Available" donations since that's
    // what NGOs are usually browsing for.
    const filter = req.query.status ? { status: req.query.status } : { status: 'Available' };

    const donations = await FoodDonation.find(filter)
        .populate('donor', 'name email phone') // show basic donor info, not their password
        .sort({ createdAt: -1 }); // newest first

    res.status(200).json({
        success: true,
        count: donations.length,
        donations
    });
});

// @route   PUT /api/donations/:id
// @desc    Update a donation's details
// @access  Protected (Donor who owns it only)
export const updateDonation = expressAsyncHandler(async (req, res) => {
    const donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
        return res.status(404).json({ success: false, message: "Donation not found" });
    }

    // Only the donor who created this donation is allowed to edit it
    if (donation.donor.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: "You can only update your own donations" });
    }

    const { foodItems, quantity, quantityUnit, expiryDateTime, pickupAddress, status } = req.body;

    if (foodItems !== undefined) donation.foodItems = foodItems;
    if (quantity !== undefined) donation.quantity = quantity;
    if (quantityUnit !== undefined) donation.quantityUnit = quantityUnit;
    if (expiryDateTime !== undefined) donation.expiryDateTime = expiryDateTime;
    if (pickupAddress !== undefined) donation.pickupAddress = pickupAddress;
    if (status !== undefined) donation.status = status;

    const updatedDonation = await donation.save(); // .save() re-runs schema validation

    res.status(200).json({
        success: true,
        message: "Donation updated successfully",
        donation: updatedDonation
    });
});

// @route   DELETE /api/donations/:id
// @desc    Delete a donation
// @access  Protected (Donor who owns it only)
export const deleteDonation = expressAsyncHandler(async (req, res) => {
    const donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
        return res.status(404).json({ success: false, message: "Donation not found" });
    }

    if (donation.donor.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: "You can only delete your own donations" });
    }

    await donation.deleteOne();

    res.status(200).json({ success: true, message: "Donation deleted successfully" });
});
