import jwt from 'jsonwebtoken';
import User from '../models/user.js';

// "auth" middleware protects routes that require a logged-in user.
// It expects the token in the header like:  Authorization: Bearer <token>
export const auth = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({ success: false, message: "No token, unauthorized" });
        }

        // Verify the token using the same secret used to sign it
        const data = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch the full user (minus password) and attach it to req.user
        // so controllers can use req.user._id, req.user.role, etc.
        const user = await User.findById(data.id).select('-password');

        if (!user) {
            return res.status(401).json({ success: false, message: "User no longer exists" });
        }

        req.user = user;
        next();
    } catch (error) {
        // jwt.verify throws if the token is invalid or expired
        return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
};

// "authorize" is a role-check middleware factory. Use it AFTER "auth".
// Example: authorize('NGO') only lets NGO users through.
// Example: authorize('Donor', 'Admin') lets either role through.
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Role '${req.user.role}' is not allowed to access this resource`
            });
        }
        next();
    };
};
