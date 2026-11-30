
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Animal = require("../models/Animal");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Upload folder
const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Image storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, uniqueName + path.extname(file.originalname).toLowerCase());
  },
});

// Image upload configuration
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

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
        description,
        location,
      } = req.body;

      const animal = new Animal({
        name,
        species,
        breed,
        age,
        gender,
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
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Image size must be below 5 MB"
          : error.message,
    });
  }

  if (error) {
    return res.status(400).json({
      message: error.message,
    });
  }

  next();
});

module.exports = router;
