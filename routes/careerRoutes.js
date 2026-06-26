import express from "express";
import multer from "multer";
import path from "path";
import Career from "../models/careerSchema.js";

const router = express.Router();

// Multer setup for resume upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/resumes");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// GET Careers page
// Example job openings
const jobOpenings = [
  { title: "Frontend Developer", location: "Vadodara", id: 1 },
  { title: "Backend Developer", location: "Vadodara", id: 2 },
  { title: "Data Analyst", location: "Remote", id: 3 },
];

router.get("/", (req, res) => {
  res.render("listings/career", { jobs: jobOpenings });
});

// POST Career Application
router.post("/apply", upload.single("resume"), async (req, res) => {
  try {
    const { name, email, phone, position } = req.body;
    const resume = req.file ? `/uploads/resumes/${req.file.filename}` : null;

    if (!resume) return res.status(400).send("Resume upload failed.");

    const newApplication = new Career({ name, email, phone, position, resume });
    await newApplication.save();

    res.send("Application submitted successfully!");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

export default router;
