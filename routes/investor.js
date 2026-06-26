// routes/investor.js
import express from 'express';
const router = express.Router();

// Route for Investor Relations Page
router.get('/', (req, res) => {
  console.log("✅ /investor-relation route hit");
  res.render('listings/investor'); // Make sure investor.ejs is inside views/listings
});

export default router;
