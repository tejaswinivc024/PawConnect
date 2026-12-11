
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Animal = require("../models/Animal");
const Application = require("../models/Application");
const Wishlist = require("../models/Wishlist");
const LostFoundReport = require("../models/LostFoundReport");
const VisitBooking = require("../models/VisitBooking");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Protect all admin routes
router.use(authMiddleware, authorizeRoles("admin"));

// GET ADMIN DASHBOARD STATISTICS
router.get("/dashboard", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalApplicants = await User.countDocuments({ role: "applicant" });
    const totalShelters = await User.countDocuments({ role: "shelter" });

    const totalAnimals = await Animal.countDocuments();
    const availableAnimals = await Animal.countDocuments({ status: "Available" });
    const adoptedAnimals = await Animal.countDocuments({ status: "Adopted" });
    const fosteredAnimals = await Animal.countDocuments({ status: "Fostered" });

    const totalApplications = await Application.countDocuments();
    const pendingApplications = await Application.countDocuments({ status: "Pending" });
    const approvedApplications = await Application.countDocuments({ status: "Approved" });
    const rejectedApplications = await Application.countDocuments({ status: "Rejected" });

    const totalLostFoundReports = await LostFoundReport.countDocuments();
    const openLostFoundReports = await LostFoundReport.countDocuments({ status: "Open" });
    const reunitedPets = await LostFoundReport.countDocuments({ status: "Reunited" });

    const totalVisits = await VisitBooking.countDocuments();
    const pendingVisits = await VisitBooking.countDocuments({ status: "Pending" });

    res.json({
      totalUsers,
      totalApplicants,
      totalShelters,
      totalAnimals,
      availableAnimals,
      adoptedAnimals,
      fosteredAnimals,
      totalApplications,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      totalLostFoundReports,
      openLostFoundReports,
      reunitedPets,
      totalVisits,
      pendingVisits,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch admin dashboard statistics",
      error: error.message,
    });
  }
});

// GET ALL REGISTERED USERS
router.get("/users", async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
      error: error.message,
    });
  }
});

// DELETE USER
router.delete("/users/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    if (userId === req.user.id) {
      return res.status(400).json({
        message: "You cannot delete your own account.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot be deleted.",
      });
    }

    if (user.role === "shelter") {
      const shelterAnimals = await Animal.find({
        shelter: userId,
      }).select("_id");

      const animalIds = shelterAnimals.map((animal) => animal._id);

      await Application.deleteMany({
        animal: { $in: animalIds },
      });

      await Wishlist.deleteMany({
        animal: { $in: animalIds },
      });

      await VisitBooking.deleteMany({
        shelter: userId,
      });

      await Animal.deleteMany({
        shelter: userId,
      });
    } else if (user.role === "applicant") {
      await Application.deleteMany({
        applicant: userId,
      });
    }

    await Wishlist.deleteMany({ user: userId });
    await VisitBooking.deleteMany({ user: userId });
    await LostFoundReport.deleteMany({ user: userId });

    await User.findByIdAndDelete(userId);

    res.json({
      message: "User and related records deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete user",
      error: error.message,
    });
  }
});

// GET ALL ANIMALS
router.get("/animals", async (req, res) => {
  try {
    const animals = await Animal.find()
      .populate("shelter", "name email")
      .sort({ createdAt: -1 });

    res.json(animals);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch animals",
      error: error.message,
    });
  }
});

// DELETE ANIMAL
router.delete("/animals/:id", async (req, res) => {
  try {
    const animalId = req.params.id;

    const animal = await Animal.findById(animalId);

    if (!animal) {
      return res.status(404).json({
        message: "Animal not found.",
      });
    }

    await Application.deleteMany({
      animal: animalId,
    });

    await Wishlist.deleteMany({
      animal: animalId,
    });

    await VisitBooking.deleteMany({
      animal: animalId,
    });

    await Animal.findByIdAndDelete(animalId);

    res.json({
      message: "Animal and related applications deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete animal",
      error: error.message,
    });
  }
});

// GET ALL APPLICATIONS
router.get("/applications", async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("applicant", "name email")
      .populate("animal", "name species status")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch applications",
      error: error.message,
    });
  }
});

// GET ALL LOST & FOUND REPORTS
router.get("/lost-found", async (req, res) => {
  try {
    const reports = await LostFoundReport.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch lost and found reports",
      error: error.message,
    });
  }
});

// GET ALL VISIT BOOKINGS
router.get("/visits", async (req, res) => {
  try {
    const visits = await VisitBooking.find()
      .populate("user", "name email")
      .populate("shelter", "name email")
      .populate("animal", "name species")
      .sort({ createdAt: -1 });
    res.json(visits);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch visit bookings",
      error: error.message,
    });
  }
});

module.exports = router;
