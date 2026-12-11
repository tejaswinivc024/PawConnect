const express = require("express");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const LostFoundReport = require("../models/LostFoundReport");
const authMiddleware = require("../middleware/authMiddleware");
const { upload, handleUploadError } = require("../middleware/uploadMiddleware");

const router = express.Router();

const deleteFileIfExists = (relativePath) => {
  if (!relativePath) return;
  const fullPath = path.join(__dirname, "..", relativePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

const getOptionalUser = (req) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return null;
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
};

// GET ALL REPORTS WITH SEARCH AND FILTERS
router.get("/", async (req, res) => {
  try {
    const { reportType, species, status, location, search } = req.query;
    const query = {};

    if (reportType && reportType !== "All") {
      query.reportType = reportType;
    }

    if (species && species !== "All") {
      query.species = species;
    }

    if (status && status !== "All") {
      query.status = status;
    }

    if (location && location.trim()) {
      query.location = { $regex: location.trim(), $options: "i" };
    }

    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: "i" };
      query.$or = [
        { petName: regex },
        { breed: regex },
        { color: regex },
        { description: regex },
        { location: regex },
      ];
    }

    const reports = await LostFoundReport.find(query)
      .select("-messages")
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

// GET CURRENT USER'S REPORTS (INCLUDING INCOMING MESSAGES)
router.get("/my-reports", authMiddleware, async (req, res) => {
  try {
    const reports = await LostFoundReport.find({ user: req.user.id })
      .populate("messages.sender", "name email")
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your reports",
      error: error.message,
    });
  }
});

// CREATE LOST OR FOUND REPORT
router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        reportType,
        petName,
        species,
        breed,
        color,
        gender,
        ageEstimate,
        location,
        dateOccurred,
        description,
        contactName,
        contactPhone,
        contactEmail,
      } = req.body;

      if (
        !reportType ||
        !species ||
        !location ||
        !dateOccurred ||
        !description ||
        !contactName ||
        !contactPhone
      ) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({
          message: "Please fill all required report fields",
        });
      }

      if (!["Lost", "Found"].includes(reportType)) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({
          message: "Report type must be Lost or Found",
        });
      }

      const report = new LostFoundReport({
        user: req.user.id,
        reportType,
        petName: petName?.trim() || (reportType === "Found" ? "Found Pet" : "Unknown"),
        species,
        breed: breed?.trim() || "",
        color: color?.trim() || "",
        gender: gender || "Unknown",
        ageEstimate: ageEstimate?.trim() || "",
        location: location.trim(),
        dateOccurred,
        description: description.trim(),
        image: req.file ? `uploads/${req.file.filename}` : "",
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail?.trim() || "",
      });

      await report.save();

      res.status(201).json({
        message: `${reportType} pet report submitted successfully`,
        report,
      });
    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({
        message: "Failed to create report",
        error: error.message,
      });
    }
  }
);

// UPDATE REPORT DETAILS OR STATUS (OWNER OR ADMIN)
router.put(
  "/:id",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      const report = await LostFoundReport.findById(req.params.id);

      if (!report) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(404).json({
          message: "Report not found",
        });
      }

      const isOwner = report.user.toString() === req.user.id;
      const isAdmin = req.user.role === "admin";

      if (!isOwner && !isAdmin) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(403).json({
          message: "You do not have permission to edit this report",
        });
      }

      const updatableFields = [
        "reportType",
        "petName",
        "species",
        "breed",
        "color",
        "gender",
        "ageEstimate",
        "location",
        "dateOccurred",
        "description",
        "contactName",
        "contactPhone",
        "contactEmail",
        "status",
      ];

      updatableFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          report[field] = req.body[field];
        }
      });

      if (req.file) {
        const oldImage = report.image;
        report.image = `uploads/${req.file.filename}`;
        deleteFileIfExists(oldImage);
      }

      await report.save();

      res.json({
        message: "Report updated successfully",
        report,
      });
    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(400).json({
        message: "Failed to update report",
        error: error.message,
      });
    }
  }
);

// UPDATE REPORT STATUS QUICKLY (OWNER OR ADMIN)
router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Open", "In Progress", "Reunited", "Closed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status value",
      });
    }

    const report = await LostFoundReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    const isOwner = report.user.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You do not have permission to update this status",
      });
    }

    report.status = status;
    await report.save();

    res.json({
      message: `Report status updated to ${status}`,
      report,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update report status",
      error: error.message,
    });
  }
});

// CONTACT REPORT OWNER / SEND SIGHTING TIP
router.post("/:id/contact", async (req, res) => {
  try {
    const { senderName, senderPhone, senderEmail, message } = req.body;

    if (!senderName || !senderName.trim() || !message || !message.trim()) {
      return res.status(400).json({
        message: "Your name and message are required",
      });
    }

    const report = await LostFoundReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    const authUser = getOptionalUser(req);

    report.messages.push({
      sender: authUser ? authUser.id : null,
      senderName: senderName.trim(),
      senderPhone: senderPhone?.trim() || "",
      senderEmail: senderEmail?.trim() || "",
      message: message.trim(),
    });

    await report.save();

    res.status(201).json({
      message: "Your message has been sent to the report owner",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to send message",
      error: error.message,
    });
  }
});

// DELETE REPORT (OWNER OR ADMIN)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const report = await LostFoundReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    const isOwner = report.user.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You do not have permission to delete this report",
      });
    }

    deleteFileIfExists(report.image);
    await LostFoundReport.findByIdAndDelete(req.params.id);

    res.json({
      message: "Report deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete report",
      error: error.message,
    });
  }
});

router.use(handleUploadError);

module.exports = router;
