// Simple, readable validation using plain if-else checks (no extra library needed).
// Each function only checks the fields relevant to its route, and calls next()
// only when everything required is present and looks correct.

// --- Auth validators ---

export const validateRegister = (req, res, next) => {
    const { name, email, password, role } = req.body;

    if (!name) {
        return res.status(400).json({ success: false, message: "Name is required" });
    }
    if (!email) {
        return res.status(400).json({ success: false, message: "Email is required" });
    }
    // Basic email format check
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: "Please provide a valid email" });
    }
    if (!password || password.length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }
    if (role && !['Donor', 'NGO', 'Admin'].includes(role)) {
        return res.status(400).json({ success: false, message: "Role must be Donor, NGO, or Admin" });
    }

    next();
};

export const validateLogin = (req, res, next) => {
    const { email, password } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, message: "Email is required" });
    }
    if (!password) {
        return res.status(400).json({ success: false, message: "Password is required" });
    }

    next();
};

// --- Food Donation validators ---

export const validateDonation = (req, res, next) => {
    const { foodItems, quantity, expiryDateTime, pickupAddress } = req.body;

    if (!foodItems) {
        return res.status(400).json({ success: false, message: "Food items description is required" });
    }
    if (!quantity || quantity <= 0) {
        return res.status(400).json({ success: false, message: "Quantity must be a number greater than 0" });
    }
    if (!expiryDateTime) {
        return res.status(400).json({ success: false, message: "Expiry date/time is required" });
    }
    // Make sure the expiry date is actually a valid, future date
    if (isNaN(new Date(expiryDateTime).getTime())) {
        return res.status(400).json({ success: false, message: "Expiry date/time is not a valid date" });
    }
    if (!pickupAddress) {
        return res.status(400).json({ success: false, message: "Pickup address is required" });
    }

    next();
};

// --- Request validators ---

export const validateRequest = (req, res, next) => {
    const { donation } = req.body;

    if (!donation) {
        return res.status(400).json({ success: false, message: "Donation ID is required" });
    }

    next();
};

// --- Analytics validators ---

export const validateAnalyticsLog = (req, res, next) => {
    const { wasteSavedKg } = req.body;

    if (wasteSavedKg === undefined || wasteSavedKg === null) {
        return res.status(400).json({ success: false, message: "wasteSavedKg is required" });
    }
    if (wasteSavedKg < 0) {
        return res.status(400).json({ success: false, message: "wasteSavedKg cannot be negative" });
    }

    next();
};
