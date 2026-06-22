import expressAsyncHandler from 'express-async-handler';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

// Small helper so we don't repeat the same jwt.sign() call everywhere
const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES }
    );
};

// @route   POST /api/auth/login
// @desc    Login a user and return a JWT
// @access  Public
// Note: "creating" a user now lives in the User CRUD (POST /api/users),
// which also returns a token. This login route is for users who already
// have an account and just need a fresh token.
export const login = expressAsyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(401).json({ success: false, message: "No user found with this email" });
    }

    // Compare the plain text password from the request with the hashed one in the DB
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ success: false, message: "Incorrect password" });
    }

    const token = generateToken(user);

    res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
});
