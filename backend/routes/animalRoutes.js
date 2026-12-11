
const express = require("express");
const path = require("path");
const fs = require("fs");

const Animal = require("../models/Animal");
const Wishlist = require("../models/Wishlist");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { upload, handleUploadError } = require("../middleware/uploadMiddleware");

const router = express.Router();

// ADD ANIMAL
router.post(
  "/",
  authMiddleware,
  authorizeRoles("shelter"),
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        name,
        species,
        breed,
        age,
        gender,
        healthStatus,
        description,
        location,
      } = req.body;

      const animal = new Animal({
        name,
        species,
        breed,
        age,
        gender,
        healthStatus: healthStatus?.trim() || "Vaccinated & Healthy",
        description,
        location,
        image: req.file ? `uploads/${req.file.filename}` : "",
        shelter: req.user.id,
      });

      await animal.save();

      res.status(201).json({
        message: "Animal added successfully",
        animal,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to add animal",
        error: error.message,
      });
    }
  }
);

// GET ALL AVAILABLE ANIMALS
router.get("/", async (req, res) => {
  try {
    const animals = await Animal.find({ status: "Available" })
      .populate("shelter", "name");

    res.json(animals);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch animals",
      error: error.message,
    });
  }
});

// GET SHELTER'S ANIMALS
router.get(
  "/my-animals",
  authMiddleware,
  authorizeRoles("shelter"),
  async (req, res) => {
    try {
      const animals = await Animal.find({
        shelter: req.user.id,
      });

      res.json(animals);
    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch your animals",
        error: error.message,
      });
    }
  }
);

// GET SINGLE ANIMAL DETAILS
router.get("/:id", async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id).populate(
      "shelter",
      "name email phone address bio"
    );

    if (!animal) {
      return res.status(404).json({
        message: "Animal not found",
      });
    }

    res.json(animal);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch animal details",
      error: error.message,
    });
  }
});

// UPDATE ANIMAL DETAILS AND PHOTO
router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("shelter"),
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        name,
        species,
        breed,
        age,
        gender,
        healthStatus,
        description,
        location,
      } = req.body;

      const animal = await Animal.findOne({
        _id: req.params.id,
        shelter: req.user.id,
      });

      if (!animal) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }

        return res.status(404).json({
          message: "Animal not found or access denied",
        });
      }

      // Update details
      animal.name = name;
      animal.species = species;
      animal.breed = breed;
      animal.age = age;
      animal.gender = gender;
      if (healthStatus !== undefined) {
        animal.healthStatus = healthStatus.trim() || "Vaccinated & Healthy";
      }
      animal.description = description;
      animal.location = location;

      // Replace photo only if a new photo is uploaded
      if (req.file) {
        const oldImage = animal.image;

        animal.image = `uploads/${req.file.filename}`;

        if (oldImage) {
          const oldImagePath = path.join(
            __dirname,
            "..",
            oldImage
          );

          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
      }

      await animal.save();

      res.json({
        message: "Animal updated successfully",
        animal,
      });
    } catch (error) {
      res.status(400).json({
        message: "Failed to update animal",
        error: error.message,
      });
    }
  }
);

// DELETE ANIMAL
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("shelter"),
  async (req, res) => {
    try {
      const animal = await Animal.findOneAndDelete({
        _id: req.params.id,
        shelter: req.user.id,
        status: "Available",
      });

      if (!animal) {
        return res.status(404).json({
          message: "Animal not found or cannot be deleted",
        });
      }

      // Delete associated photo
      if (animal.image) {
        const imagePath = path.join(
          __dirname,
          "..",
          animal.image
        );

        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }

      await Wishlist.deleteMany({ animal: animal._id });

      res.json({
        message: "Animal deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to delete animal",
        error: error.message,
      });
    }
  }
);

// Handle image upload errors
router.use(handleUploadError);

module.exports = router;
