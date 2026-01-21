import express from "express";
import Timer from "../database/models/Timer.js";

const router = express.Router();

// Get all timers for the shop
router.get("/", async (req, res) => {
    try {
        const session = res.locals.shopify.session;
        const timers = await Timer.find({ shopDomain: session.shop }).sort({ createdAt: -1 });
        res.status(200).json(timers);
        console.log("NewTimer page loaded"); 

    } catch (error) {
        console.error("Error fetching timers:", error);
        res.status(500).json({ error: "Failed to fetch timers" });
    }
});

// Create a new timer
router.post("/", async (req, res) => {
    try {
        const session = res.locals.shopify.session;
        const { title, startDate, endDate, description, displayOptions, urgencySettings } = req.body;

        const newTimer = new Timer({
            shopDomain: session.shop,
            title,
            startDate,
            endDate,
            description,
            displayOptions,
            urgencySettings,
        });

        await newTimer.save();
        res.status(201).json(newTimer);
    } catch (error) {
        console.error("Error creating timer:", error);
        res.status(500).json({ error: "Failed to create timer" });
    }
});

// Update a timer
router.put("/:id", async (req, res) => {
    try {
        const session = res.locals.shopify.session;
        const { id } = req.params;
        const updates = req.body;

        const timer = await Timer.findOneAndUpdate(
            { _id: id, shopDomain: session.shop },
            updates,
            { new: true }
        );

        if (!timer) {
            return res.status(404).json({ error: "Timer not found" });
        }

        res.status(200).json(timer);
    } catch (error) {
        console.error("Error updating timer:", error);
        res.status(500).json({ error: "Failed to update timer" });
    }
});

// Delete a timer
router.delete("/:id", async (req, res) => {
    try {
        const session = res.locals.shopify.session;
        const { id } = req.params;

        const timer = await Timer.findOneAndDelete({ _id: id, shopDomain: session.shop });

        if (!timer) {
            return res.status(404).json({ error: "Timer not found" });
        }

        res.status(200).json({ message: "Timer deleted successfully" });
    } catch (error) {
        console.error("Error deleting timer:", error);
        res.status(500).json({ error: "Failed to delete timer" });
    }
});

// Widget API - Get active timer (Public route, might need separate handling for validation)
// Note: This route might need to be outside the authenticated middleware if accessed by storefront directly
// without app session. However, for App Proxy or similar, it's different.
// For Theme App Extension dealing with AJAX, we often use a public endpoint.
// Let's create a separate public router or handle it in index.js for public access.
// For now, these are Admin routes.

export default router;
