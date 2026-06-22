import { Schema, model } from 'mongoose';

// Analytics Model (Log)
// A simple record used to track impact metrics over time, e.g. for a dashboard
// chart showing "how much food waste have we saved this month".
// One log entry is usually created whenever a donation is marked as Delivered.
const analyticsSchema = new Schema({
    wasteSavedKg: {
        type: Number,
        required: [true, 'Waste saved (KG) is required'],
        min: [0, 'Waste saved cannot be negative']
    },
    totalDonations: {
        type: Number,
        required: [true, 'Total donations count is required'],
        min: [0, 'Total donations cannot be negative'],
        default: 1
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    note: {
        type: String,
        trim: true
        // Optional free-text note, e.g. "Ramadan food drive batch 3"
    }
}, { timestamps: true });

const Analytics = model('Analytics', analyticsSchema);
export default Analytics;
