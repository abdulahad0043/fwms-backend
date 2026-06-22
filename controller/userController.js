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

// @route   POST /api/users
// @desc    Create (register) a new user - Donor, NGO, or Admin
// @access  Public
// This doubles as "register" - it also returns a JWT so the user is
// immediately logged in after their account is created.
export const createUser = expressAsyncHandler(async (req, res) => {
    const { name, email, password, role, phone, address } = req.body;

    // Prevent duplicate accounts on the same email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ success: false, message: "User already exists with this email" });
    }

    // Hash the password before saving - we NEVER store plain text passwords
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role,   // defaults to 'Donor' in the schema if not provided
        phone,
        address
    });

    const token = generateToken(user);

    res.status(201).json({
        success: true,
        message: "User created successfully",
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
});

// @route   GET /api/users          -> get ALL users
// @route   GET /api/users/:id      -> get ONE user by id
// @desc    Combined "read" endpoint - id is optional
// @access  Protected (any logged-in user can call this)
export const getUsers = expressAsyncHandler(async (req, res) => {
    // If an :id was given in the URL, return just that one user
    if (req.params.id) {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        return res.status(200).json({ success: true, user });
    }

    // Otherwise return every user in the system
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: users.length,
        users
    });
});

// @route   PUT /api/users/:id
// @desc    Update a user's details
// @access  Protected (a user can update their own account; Admin can update anyone)
export const updateUser = expressAsyncHandler(async (req, res) => {
    const targetId = req.params.id;

    // Only the account owner OR an Admin is allowed to make this change
    if (req.user._id.toString() !== targetId && req.user.role !== 'Admin') {
        return res.status(403).json({ success: false, message: "You can only update your own account" });
    }

    const { name, phone, address } = req.body;
    // Email/password/role are intentionally left out here - those need their
    // own more carefully guarded flow, so we keep this endpoint simple.

    const updatedUser = await User.findByIdAndUpdate(
        targetId,
        { name, phone, address },
        { new: true, runValidators: true } // return the updated doc & re-run schema validation
    ).select('-password');

    if (!updatedUser) {
        return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
        success: true,
        message: "User updated successfully",
        user: updatedUser
    });
});

// @route   DELETE /api/users/:id
// @desc    Delete a user account
// @access  Protected (a user can delete their own account; Admin can delete anyone)
export const deleteUser = expressAsyncHandler(async (req, res) => {
    const targetId = req.params.id;

    if (req.user._id.toString() !== targetId && req.user.role !== 'Admin') {
        return res.status(403).json({ success: false, message: "You can only delete your own account" });
    }

    const user = await User.findById(targetId);
    if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
    }

    await user.deleteOne();

    res.status(200).json({ success: true, message: "User deleted successfully" });
});
