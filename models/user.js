import { Schema, model } from 'mongoose';

// User Model
// Represents anyone using the system: a Donor (gives food), an NGO (claims food),
// or an Admin (manages everything). The "role" field decides what they can do.
const userSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [3, 'Name must be at least 3 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
        // Note: this stores the HASHED password, never the plain text one.
        // Hashing happens in the controller using bcryptjs before saving.
    },
    role: {
        type: String,
        required: true,
        enum: {
            values: ['Donor', 'NGO', 'Admin'],
            message: '{VALUE} is not a valid role'
        },
        default: 'Donor'
    },
    phone: {
        type: String,
        trim: true
    },
    address: {
        type: String,
        trim: true
    }
}, { timestamps: true });
// timestamps: true -> automatically adds createdAt and updatedAt fields

const User = model('User', userSchema);
export default User;
