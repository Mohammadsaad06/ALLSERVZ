import express from "express";
import Service from "../models/servicesSchema.js";
import Review from "../models/review.js";
import Booking from "../models/bookingform.js";
import { body, validationResult } from "express-validator";
import * as ContactMessageModule from "../models/ContactMessage.js";
const ContactMessage = ContactMessageModule.default || ContactMessageModule;
import { sendEmail } from "../utils/sendEmail.js";

import {
  searchServices,
  listCategoryServices,
  CATEGORY_DISPLAY_NAMES,
} from "../controllers/serviceController.js";

const router = express.Router();

// --- Search Services API ---
router.get("/search", async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    const result = await searchServices(q, +page, +limit);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// --- Home Page ---
router.get("/", async (req, res) => {
  try {
    const topServices = await Service.find({ category: { $ne: "ac" } })
      .limit(10)
      .lean({ virtuals: true });

    const acServices = await Service.find({ category: { $regex: /^ac$/i } })
      .limit(10)
      .lean({ virtuals: true });

    res.render("listings/homepage", {
      topServices,
      acServices,
      CATEGORY_DISPLAY_NAMES,
    });
  } catch (err) {
    console.error("❌ Error rendering homepage:", err);
    res.status(500).send("Internal Server Error");
  }
});


// --- Our Services Page ---
router.get("/services", async (req, res, next) => {
  try {
    const allServices = await Service.find({}).lean({ virtuals: true });
    res.render("listings/services-page", { allServices });
  } catch (err) {
    next(err);
  }
});

// --- Services by Category ---
router.get("/services/category/:category", listCategoryServices);

// --- Service Detail Page ---
router.get("/services/detail/:slug", async (req, res) => {
  try {
    const service = await Service.findOne({ slug: req.params.slug }).lean({ virtuals: true });

    if (!service) return res.status(404).send("Service not found");

    const reviews = await Review.find({ service: service._id })
      .populate("author", "username")
      .sort({ createdAt: -1 })
      .lean();

    res.render("listings/showpage", { service, reviews });
  } catch (err) {
    console.error("❌ Error in service detail route:", err);
    res.status(500).send("Internal Server Error");
  }
});

// --- Booking Form GET ---
router.get("/book-now", async (req, res) => {
  const { service: slug, ...prefill } = req.query;

  try {
    const selectedService = await Service.findOne({ slug }).lean();

    if (!selectedService) {
      console.log("❌ Service not found:", slug);
      return res.status(404).send("Invalid service");
    }

    res.render("listings/bookingform", {
      service: selectedService,
      prefill,
    });
  } catch (err) {
    console.error("❌ Error in /book-now:", err);
    res.status(500).send("Internal Server Error");
  }
});

// --- Booking Form POST ---
router.post("/book-now", async (req, res) => {
  try {
    const newBooking = await Booking.create(req.body);
    req.session.bookingId = newBooking._id;

    const redirectMap = {
      UPI: "/payment/upi",
      "Credit/Debit Card": "/payment/card",
      "Net Banking": "/payment/netbanking",
      "Cash on Service": "/payment/cash",
    };

    const redirectUrl = redirectMap[req.body.paymentMode] || "/";
    res.redirect(redirectUrl);
  } catch (err) {
    console.error(err);
    res.status(400).send("Booking failed. Please try again.");
  }
});

// --- Payment Pages ---
router.get("/payment/upi", (req, res) =>
  res.render("listings/upi", { bookingId: req.query.bookingId })
);
router.get("/payment/card", (req, res) =>
  res.render("listings/card", { bookingId: req.query.bookingId })
);
router.get("/payment/netbanking", (req, res) =>
  res.render("listings/netbanking", { bookingId: req.query.bookingId })
);
router.get("/payment/cash", (req, res) =>
  res.render("listings/cashonservice", { bookingId: req.query.bookingId })
);

// --- Payment Success Pages ---
router.get("/payment/upi/success", (req, res) => {
  res.render("listings/successpage", {
    service: { title: "UPI Paid Service" },
    booking: {
      customerName: "Customer",
      scheduledDate: "Today",
      scheduledTimeSlot: "9 AM – 12 PM",
      paymentMode: "UPI",
    },
  });
});
router.get("/payment/card/success", (req, res) => {
  res.render("listings/successpage", {
    service: { title: "Card Paid Service" },
    booking: {
      customerName: "Customer",
      scheduledDate: "Today",
      scheduledTimeSlot: "12 PM – 3 PM",
      paymentMode: "Credit/Debit Card",
    },
  });
});
router.get("/payment/netbanking/success", (req, res) => {
  res.render("listings/successpage", {
    service: { title: "Net Banking Paid Service" },
    booking: {
      customerName: "Customer",
      scheduledDate: "Today",
      scheduledTimeSlot: "3 PM – 6 PM",
      paymentMode: "Net Banking",
    },
  });
});

// --- Booking Status Page ---
router.get("/booking/status/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("service")
      .lean();

    if (!booking) return res.status(404).send("Booking not found");

    res.render("listings/bookingstatus", { booking });
  } catch (err) {
    console.error("❌ Error loading booking status:", err);
    res.status(500).send("Internal Server Error");
  }
});

// --- About Us Page ---
router.get("/aboutus", (req, res) => {
  res.render("listings/aboutus");
});

// --- Premium Page ---
router.get("/premium", (req, res) => {
  res.render("listings/premium");
});

// //investor-relation page:
// router.get('/investor', (req, res) => {
//   res.render('investor');
// });

//term & condition page:
router.get('/terms', (req, res) => {
  res.render('listings/term-and-condition'); // use renamed file here
});

//privacy-policy page:
router.get("/privacy-policy", (req, res) => {
  res.render("listings/privacypolicy");
});


// --- Contact Us Page GET ---
router.get("/contactus", (req, res) => {
  res.render("listings/contactus", { errors: [], old: {} });
});

// --- Contact Us Page POST with validation ---
router.post(
  "/contactus",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").trim().isEmail().withMessage("A valid email is required"),
    body("subject").trim().notEmpty().withMessage("Subject is required"),
    body("message")
      .trim()
      .isLength({ min: 10 })
      .withMessage("Message must be at least 10 characters long"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("listings/contactus", {
        errors: errors.array(),
        old: req.body,
      });
    }

    const { name, email, subject, message } = req.body;

    try {
      // Save to MongoDB
      await ContactMessage.create({ name, email, subject, message });

      // Email confirmation
      const htmlMessage = `
        <h3>Hi ${name},</h3>
        <p>Thank you for contacting ALLSERVEZ. We have received your message:</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong> ${message}</p>
        <br>
        <p>Our team will get back to you shortly.</p>
        <p>Best Regards,<br>ALLSERVEZ Team</p>
      `;
      await sendEmail(email, "We've received your message", htmlMessage);

      res.render("listings/response", { name });
    } catch (err) {
      console.error("❌ Error sending contact message:", err);
      res.status(500).render("listings/contactus", {
        errors: [{ msg: "Something went wrong. Please try again later." }],
        old: req.body,
      });
    }
  }
);


//premium form:
router.post(
  "/premium/signup",
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
    body("email").trim().isEmail().withMessage("A valid email is required"),
    body("agree")
      .equals("on")
      .withMessage("You must accept the Privacy Policy")
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Render form again with error messages and old input
      return res.status(422).render("listings/premium-signup", {
        old: req.body,
        errors: errors.mapped()
      });
    }
    // Validation passed – redirect to checkout
    res.redirect(303, `/premium/checkout?name=${encodeURIComponent(req.body.name)}&email=${encodeURIComponent(req.body.email)}`);
  }
);

// --- Test Page ---
router.get("/page", (req, res) => res.render("layouts/boilerplate"));

// --- Catch-All Category Page ---
router.get("/:category", listCategoryServices);

export default router;
