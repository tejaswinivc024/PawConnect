const express = require("express");
const Wishlist = require("../models/Wishlist");
const Animal = require("../models/Animal");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET USER WISHLIST
router.get("/", authMiddleware, async (req, res) => {
  try {
    const items = await Wishlist.find({ user: req.user.id })
      .populate({
        path: "animal",
        populate: { path: "shelter", select: "name email phone address" },
      })
      .sort({ createdAt: -1 });

    // Filter out orphaned items whose animal was deleted
    const validItems = items.filter((item) => item.animal !== null);

    res.json(validItems);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch wishlist",
      error: error.message,
    });
  }
});

// ADD ANIMAL TO WISHLIST
router.post("/:animalId", authMiddleware, async (req, res) => {
  try {
    const { animalId } = req.params;

    const animal = await Animal.findById(animalId);
    if (!animal) {
      return res.status(404).json({
        message: "Animal not found",
      });
    }

    const existing = await Wishlist.findOne({
      user: req.user.id,
      animal: animalId,
    });

    if (existing) {
      return res.status(200).json({
        message: "Animal is already in your wishlist",
        item: existing,
      });
    }

    const item = new Wishlist({
      user: req.user.id,
      animal: animalId,
    });

    await item.save();

    res.status(201).json({
      message: "Added to wishlist",
      item,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add to wishlist",
      error: error.message,
    });
  }
});

// REMOVE ANIMAL FROM WISHLIST
router.delete("/:animalId", authMiddleware, async (req, res) => {
  try {
    const { animalId } = req.params;

    const deleted = await Wishlist.findOneAndDelete({
      user: req.user.id,
      animal: animalId,
    });

    if (!deleted) {
      return res.status(404).json({
        message: "Item not found in wishlist",
      });
    }

    res.json({
      message: "Removed from wishlist",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to remove from wishlist",
      error: error.message,
    });
  }
});

module.exports = router;
