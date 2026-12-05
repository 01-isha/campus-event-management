const express = require("express");
const Event = require("../models/Event");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Get all events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find()
      .populate("createdBy", "name")
      .populate("attendees", "name email")
      .sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create event (Admin/Organizer only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, date, time, venue, category, capacity } = req.body;
    const event = await Event.create({
      title,
      description,
      date,
      time,
      venue,
      category,
      capacity: Number(capacity) || 50,
      createdBy: req.user._id,
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Register/RSVP for an event
router.post("/:id/register", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const alreadyRegistered = event.attendees.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (alreadyRegistered) {
      return res.status(400).json({ message: "Already registered for this event" });
    }
    if (event.attendees.length >= event.capacity) {
      return res.status(400).json({ message: "Event is full" });
    }

    event.attendees.push(req.user._id);
    await event.save();

    const updated = await Event.findById(req.params.id)
      .populate("createdBy", "name")
      .populate("attendees", "name email");

    res.json({ message: "RSVP confirmed", event: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel RSVP for an event
router.post("/:id/cancel", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.attendees = event.attendees.filter(
      (id) => id.toString() !== req.user._id.toString()
    );
    await event.save();

    const updated = await Event.findById(req.params.id)
      .populate("createdBy", "name")
      .populate("attendees", "name email");

    res.json({ message: "RSVP cancelled", event: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete event (Admin/Organizer only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;