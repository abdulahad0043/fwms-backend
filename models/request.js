import { Schema, model } from 'mongoose';

// Request Model (a.k.a. Order)
// Created when an NGO claims a FoodDonation. It tracks the lifecycle of that
// claim from "Pending" all the way to "Delivered".
const requestSchema = new Schema({
    ngo: {
        type: Schema.Types.ObjectId,
        ref: 'User', // the NGO (a User with role "NGO") making the request
        required: [true, 'NGO ID is required']
    },
    donation: {
        type: Schema.Types.ObjectId,
        ref: 'FoodDonation', // which donation is being requested/claimed
        required: [true, 'Donation ID is required']
    },
    requestStatus: {
        type: String,
        enum: {
            values: ['Pending', 'Accepted', 'Rejected', 'Delivered'],
            message: '{VALUE} is not a valid request status'
        },
        default: 'Pending'
    },
    deliveryDetails: {
        contactPerson: { type: String, trim: true },
        contactPhone: { type: String, trim: true },
        deliveryAddress: { type: String, trim: true },
        notes: { type: String, trim: true }
    }
}, { timestamps: true });

const Request = model('Request', requestSchema);
export default Request;
