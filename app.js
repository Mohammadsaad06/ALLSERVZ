import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import methodOverride from 'method-override';
import session from 'express-session';
import flash from 'connect-flash';
import path from 'path';
import { fileURLToPath } from 'url';
import ejsMate from 'ejs-mate';
import careerRoutes from "./routes/careerRoutes.js";
import MongoStore from 'connect-mongo';

// ✅ Import DB & Models
import dbConnection from './config/dbConnection.js';
import Service from './models/servicesSchema.js';
import Review from './models/review.js';

// ✅ Import Routes
import serviceRoutes from './routes/service.js';
import contactRoutes from './routes/contactus.js';
import investorRoutes from './routes/investor.js';
import reviewRoutes from './routes/reviewRoutes.js';
// import tearmconditionRoutes from './routes/tearmcondition.js';
// import privacyRoutes from './routes/privacy.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Connect to MongoDB
dbConnection();
app.get('/test', (req, res) => {
  res.send('Test route works!');
});
// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// ✅ View Engine
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ✅ Session & Flash Configuration
const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGODB_URI,
  ttl: 24 * 60 * 60,
  autoRemove: 'native',
});

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 },
  })
);
app.use(
  session({
    secret: 'testsecret',
    resave: false,
    saveUninitialized: false,
  })
);

app.use(flash());

// ✅ Set flash messages & bookingId globally
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.bookingId = req.session.bookingId || null;
  next();
});

// ✅ Routes
app.use('/investor-relation', investorRoutes);
app.use("/careers", careerRoutes);
app.use('/', contactRoutes);
// app.use('/', tearmconditionRoutes);
// app.use("/", privacyRoutes);
app.use('/', serviceRoutes);
app.use('/reviews', reviewRoutes);

// ✅ Homepage Route
app.get('/', async (req, res) => {
  try {
    const topServices = await Service.find({ discount: { $gte: 5 } }).lean();
    const acServices = await Service.find({ category: 'ac' }).lean();
    res.render('listings/homepage', { topServices, acServices });
  } catch (err) {
    console.error('❌ Error loading homepage services:', err);
    res.status(500).send('Internal Server Error');
  }
});

// ✅ Start Server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

export default app;
