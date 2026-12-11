
const mongoose = require("mongoose");

const animalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    species: {
      type: String,
      enum: ["Dog", "Cat", "Rabbit", "Other"],
      required: true,
    },

    breed: {
      type: String,
      default: "Unknown",
    },

    age: {
      type: Number,
      required: true,
      min: 0,
    },

    gender: {
      type: String,
      enum: ["Male", "Female"],
      required: true,
    },

    healthStatus: {
      type: String,
      default: "Vaccinated & Healthy",
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    location: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: "",
    },

    shelter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["Available", "Adopted", "Fostered"],
      default: "Available",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Animal", animalSchema);
