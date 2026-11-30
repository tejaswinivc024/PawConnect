
const express = require("express");
const Application = require("../models/Application");
const Animal = require("../models/Animal");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// SUBMIT ADOPTION OR FOSTER APPLICATION
router.post(
  "/",
  authMiddleware,
  authorizeRoles("applicant"),
  async (req, res) => {
    try {
      const { animal, applicationType, reason, contactNumber, address } =
        req.body;

      if (!animal || !applicationType || !reason || !contactNumber || !address) {
        return res.status(400).json({
          message: "Please fill all required fields",
        });
      }

      if (!["Adoption", "Foster"].includes(applicationType)) {
        return res.status(400).json({
          message: "Invalid application type",
        });
      }

      const animalExists = await Animal.findOne({
        _id: animal,
        status: "Available",
      });

      if (!animalExists) {
        return res.status(404).json({
          message: "Animal not found or unavailable",
        });
      }

      const existingApplication = await Application.findOne({
        applicant: req.user.id,
        animal,
        status: "Pending",
      });

      if (existingApplication) {
        return res.status(400).json({
          message: "You already have a pending application for this animal",
        });
      }

      const newApplication = new Application({
        applicant: req.user.id,
        animal,
        applicationType,
        reason,
        contactNumber,
        address,
      });

      await newApplication.save();

      res.status(201).json({
        message: "Application submitted successfully",
        application: newApplication,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to submit application",
        error: error.message,
      });
    }
  }
);

// APPLICANT: VIEW OWN APPLICATIONS
router.get(
  "/my-applications",
  authMiddleware,
  authorizeRoles("applicant"),
  async (req, res) => {
    try {
      const applications = await Application.find({
        applicant: req.user.id,
      })
        .populate("animal")
        .sort({ createdAt: -1 });

      res.json(applications);
    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch applications",
        error: error.message,
      });
    }
  }
);

// SHELTER: VIEW APPLICATIONS FOR ITS ANIMALS
router.get(
  "/shelter-applications",
  authMiddleware,
  authorizeRoles("shelter"),
  async (req, res) => {
    try {
      const animals = await Animal.find({
        shelter: req.user.id,
      }).select("_id");

      const animalIds = animals.map((animal) => animal._id);

      const applications = await Application.find({
        animal: { $in: animalIds },
      })
        .populate("applicant", "name email")
        .populate("animal", "name species image")
        .sort({ createdAt: -1 });

      res.json(applications);
    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch shelter applications",
        error: error.message,
      });
    }
  }
);

// SHELTER: APPROVE OR REJECT APPLICATION
router.put(
  "/:id/status",
  authMiddleware,
  authorizeRoles("shelter"),
  async (req, res) => {
    try {
      const { status } = req.body;

      if (!["Approved", "Rejected"].includes(status)) {
        return res.status(400).json({
          message: "Status must be Approved or Rejected",
        });
      }

      const application = await Application.findById(req.params.id)
        .populate("animal");

      if (!application) {
        return res.status(404).json({
          message: "Application not found",
        });
      }

      if (
        application.animal.shelter.toString() !== req.user.id
      ) {
        return res.status(403).json({
          message: "You cannot manage this application",
        });
      }

      if (application.status !== "Pending") {
        return res.status(400).json({
          message: "This application has already been reviewed",
        });
      }

      application.status = status;
      await application.save();

      if (status === "Approved") {
        application.animal.status =
          application.applicationType === "Adoption"
            ? "Adopted"
            : "Fostered";

        await application.animal.save();

        // Reject other pending applications for the same animal
        await Application.updateMany(
          {
            animal: application.animal._id,
            _id: { $ne: application._id },
            status: "Pending",
          },
          { status: "Rejected" }
        );
      }

      res.json({
        message: `Application ${status.toLowerCase()} successfully`,
        application,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update application",
        error: error.message,
      });
    }
  }
);

module.exports = router;
