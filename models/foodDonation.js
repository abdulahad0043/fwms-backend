import { Schema, model } from 'mongoose';

// FoodDonation Model
// Represents a single batch of food that a Donor wants to give away.
// NGOs browse these donations and create a "Request" (see requestModel.js) to claim one.
const foodDonationSchema = new Schema({
    donor: {
        type: Schema.Types.ObjectId,
        ref: 'User', // links this donation back to the User who created it
        required: [true, 'Donor ID is required']
    },
    foodItems: {
        type: String,
        required: [true, 'Food items description is required'],
        trim: true
        // e.g. "20 boxes of cooked rice and vegetables"
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [1, 'Quantity must be at least 1']
    },
    quantityUnit: {
        type: String,
        enum: ['kg', 'plates', 'packets', 'liters'],
        default: 'kg'
    },
    expiryDateTime: {
        type: Date,
        required: [true, 'Expiry date/time is required']
        // After this time the food is no longer safe to deliver
    },
    pickupAddress: {
        type: String,
        required: [true, 'Pickup address is required'],
        trim: true
    },
    status: {
        type: String,
        enum: {
            values: ['Available', 'Accepted', 'Delivered', 'Expired'],
            message: '{VALUE} is not a valid status'
        },
        default: 'Available'
        // Available -> Accepted (an NGO claimed it) -> Delivered (handed over)
    }
}, { timestamps: true });

const FoodDonation = model('FoodDonation', foodDonationSchema);
export default FoodDonation;
