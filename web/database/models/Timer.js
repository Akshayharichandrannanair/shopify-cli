import mongoose from "mongoose";

const TimerSchema = new mongoose.Schema({
    shopDomain: {
        type: String,
        required: true,
        index: true,
    },
    title: {
        type: String,
        required: true,
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true,
    },
    description: {
        type: String,
    },
    displayOptions: {
        backgroundColor: { type: String, default: "#000000" },
        textColor: { type: String, default: "#FFFFFF" },
        fontSize: { type: String, default: "16px" },
        position: { type: String, default: "top-bar" }, // top-bar, product-page
    },
    urgencySettings: {
        notifyAtMinutes: { type: Number, default: 5 },
        visualEffect: { type: String, default: "pulse" }, // pulse, none
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.model("Timer", TimerSchema);
