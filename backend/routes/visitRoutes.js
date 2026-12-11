const express = require("express");
const User = require("../models/User");
const Animal = require("../models/Animal");
const VisitBooking = require("../models/VisitBooking");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

const AVAILABLE_TIME_SLOTS = [
  "09:00 AM - 10:00 AM",
  "10:30 AM - 11:30 AM",
  "12:00 PM - 01:00 PM",
  "02:00 PM - 03:00 PM",
  "03:30 PM - 04:30 PM",
  "05:00 PM - 06:00 PM",
];

// BROWSE REGISTERED SHELTERS WITH THEIR AVAILABLE PETS
router.get("/shelters", async (req, res) => {
  try {
    const shelters = await User.find({ role: "shelter" })
      .select("name email phone address bio createdAt")
      .sort({ name: 1 });

    const shelterIds = shelters.map((s) => s._id);

    const availableAnimals = await Animal.find({
      shelter: { $in: shelterIds },
      status: "Available",
    }).sort({ createdAt: -1 });

    const animalsByShelter = {};
    availableAnimals.forEach((animal) => {
      const key = animal.shelter.toString();
      if (!animalsByShelter[key]) animalsByShelter[key] = [];
      animalsByShelter[key].push(animal);
    });

    const result = shelters.map((shelter) => ({
      _id: shelter._id,
      name: shelter.name,
      email: shelter.email,
      phone: shelter.phone,
      address: shelter.address,
      bio: shelter.bio,
      animals: animalsByShelter[shelter._id.toString()] || [],
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch shelters",
      error: error.message,
    });
  }
});

// GET AVAILABLE TIME SLOTS FOR A SHELTER ON A GIVEN DATE
router.get("/slots", async (req, res) => {
  try {
    const { shelterId, date } = req.query;

    if (!shelterId || !date) {
      return res.status(400).json({
        message: "Shelter ID and date are required",
      });
    }

    const shelter = await User.findOne({ _id: shelterId, role: "shelter" });
    if (!shelter) {
      return res.status(404).json({
        message: "Shelter not found",
      });
    }

    const activeBookings = await VisitBooking.find({
      shelter: shelterId,
      visitDate: date,
      status: { $in: ["Pending", "Approved"] },
    }).select("timeSlot");

    const bookedSlots = new Set(activeBookings.map((b) => b.timeSlot));

    const slots = AVAILABLE_TIME_SLOTS.map((slot) => ({
      timeSlot: slot,
      available: !bookedSlots.has(slot),
    }));

    res.json({
      shelterId,
      date,
      slots,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch time slots",
      error: error.message,
    });
  }
});

// SUBMIT A SHELTER VISIT BOOKING REQUEST
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      shelter,
      animal,
      visitDate,
      timeSlot,
      visitorName,
      visitorPhone,
      visitorEmail,
      visitorsCount,
      notes,
    } = req.body;

    if (!shelter || !visitDate || !timeSlot || !visitorName || !visitorPhone) {
      return res.status(400).json({
        message: "Please fill all required booking fields",
      });
    }

    if (req.user.role === "shelter" || shelter === req.user.id) {
      return res.status(403).json({
        message: "Shelter accounts cannot book visitor appointments",
      });
    }

    const shelterDoc = await User.findOne({ _id: shelter, role: "shelter" });
    if (!shelterDoc) {
      return res.status(404).json({
        message: "Selected shelter not found",
      });
    }

    if (!AVAILABLE_TIME_SLOTS.includes(timeSlot)) {
      return res.status(400).json({
        message: "Invalid time slot selected",
      });
    }

    // Check date is not in the past (compare YYYY-MM-DD in local server date)
    const todayStr = new Date().toISOString().split("T")[0];
    if (visitDate < todayStr) {
      return res.status(400).json({
        message: "Visit date cannot be in the past",
      });
    }

    let animalId = null;
    if (animal) {
      const animalDoc = await Animal.findOne({
        _id: animal,
        shelter,
        status: "Available",
      });
      if (!animalDoc) {
        return res.status(404).json({
          message: "Selected animal is not available at this shelter",
        });
      }
      animalId = animalDoc._id;
    }

    const conflictingBooking = await VisitBooking.findOne({
      shelter,
      visitDate,
      timeSlot,
      status: { $in: ["Pending", "Approved"] },
    });

    if (conflictingBooking) {
      return res.status(409).json({
        message: "This time slot is already booked. Please select another slot.",
      });
    }

    const booking = new VisitBooking({
      user: req.user.id,
      shelter,
      animal: animalId,
      visitDate,
      timeSlot,
      visitorName: visitorName.trim(),
      visitorPhone: visitorPhone.trim(),
      visitorEmail: visitorEmail?.trim() || "",
      visitorsCount: Number(visitorsCount) || 1,
      notes: notes?.trim() || "",
    });

    await booking.save();

    const populated = await VisitBooking.findById(booking._id)
      .populate("shelter", "name email phone address")
      .populate("animal", "name species breed image");

    res.status(201).json({
      message: "Shelter visit request submitted successfully",
      booking: populated,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to submit visit booking",
      error: error.message,
    });
  }
});

// USER: TRACK OWN VISIT BOOKINGS
router.get("/my-visits", authMiddleware, async (req, res) => {
  try {
    const visits = await VisitBooking.find({ user: req.user.id })
      .populate("shelter", "name email phone address")
      .populate("animal", "name species breed image status")
      .sort({ visitDate: 1, createdAt: -1 });

    res.json(visits);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your visit bookings",
      error: error.message,
    });
  }
});

// USER: CANCEL OWN VISIT BOOKING
router.put("/:id/cancel", authMiddleware, async (req, res) => {
  try {
    const visit = await VisitBooking.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!visit) {
      return res.status(404).json({
        message: "Visit booking not found",
      });
    }

    if (!["Pending", "Approved"].includes(visit.status)) {
      return res.status(400).json({
        message: "Only pending or approved visits can be cancelled",
      });
    }

    visit.status = "Cancelled";
    await visit.save();

    res.json({
      message: "Visit booking cancelled",
      visit,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to cancel visit booking",
      error: error.message,
    });
  }
});

// SHELTER: VIEW VISIT REQUESTS
router.get(
  "/shelter-visits",
  authMiddleware,
  authorizeRoles("shelter"),
  async (req, res) => {
    try {
      const visits = await VisitBooking.find({ shelter: req.user.id })
        .populate("user", "name email phone")
        .populate("animal", "name species breed image")
        .sort({ visitDate: 1, createdAt: -1 });

      res.json(visits);
    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch shelter visit requests",
        error: error.message,
      });
    }
  }
);

// SHELTER: APPROVE, REJECT, OR COMPLETE VISIT REQUEST
router.put(
  "/:id/status",
  authMiddleware,
  authorizeRoles("shelter"),
  async (req, res) => {
    try {
      const { status, shelterNote } = req.body;

      if (!["Approved", "Rejected", "Completed"].includes(status)) {
        return res.status(400).json({
          message: "Status must be Approved, Rejected, or Completed",
        });
      }

      const visit = await VisitBooking.findOne({
        _id: req.params.id,
        shelter: req.user.id,
      });

      if (!visit) {
        return res.status(404).json({
          message: "Visit booking not found",
        });
      }

      if (visit.status === "Cancelled") {
        return res.status(400).json({
          message: "Cancelled visit bookings cannot be modified",
        });
      }

      if (status === "Approved") {
        const conflict = await VisitBooking.findOne({
          _id: { $ne: visit._id },
          shelter: req.user.id,
          visitDate: visit.visitDate,
          timeSlot: visit.timeSlot,
          status: "Approved",
        });
        if (conflict) {
          return res.status(409).json({
            message: "Another visit is already approved for this date and slot",
          });
        }
      }

      visit.status = status;
      if (shelterNote !== undefined) {
        visit.shelterNote = shelterNote.trim();
      }
      await visit.save();

      const updated = await VisitBooking.findById(visit._id)
        .populate("user", "name email phone")
        .populate("animal", "name species breed image");

      res.json({
        message: `Visit booking ${status.toLowerCase()} successfully`,
        visit: updated,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update visit booking",
        error: error.message,
      });
    }
  }
);

module.exports = router;
