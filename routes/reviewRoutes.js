import express from "express";
import Review from "../models/review.js";
import Service from "../models/servicesSchema.js";

const router = express.Router();

// ✅ Fetch all reviews
router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user service")
      .sort({ createdAt: -1 })
      .lean();

    res.render("reviews/index", { reviews });
  } catch (err) {
    console.error("❌ Error fetching reviews:", err);
    res.status(500).send("Internal Server Error");
  }
});

// ✅ Add a review
router.post("/:serviceId", async (req, res) => {
  try {
    const { serviceId } = req.params;
    const { rating, comment } = req.body;

    const review = new Review({
      user: req.user?._id || null, // Update if using auth later
      service: serviceId,
      rating,
      comment,
    });

    await review.save();
    req.flash("success_msg", "Review added successfully!");
    res.redirect(`/reviews`);
  } catch (err) {
    console.error("❌ Error saving review:", err);
    req.flash("error_msg", "Something went wrong!");
    res.redirect("back");
  }
});

export default router;
