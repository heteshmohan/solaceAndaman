require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');
const connectDB = require('./config/db');
const routes = require('./routes/index');

const app = express();

// Database Connection
connectDB();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple CORS middleware for the mobile app
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH');
        return res.status(200).json({});
    }
    next();
});

// Session configuration
app.use(session({
    secret: 'solace_andaman_super_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// View Engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Routes
const apiRoutes = require('./routes/api');

app.get('/health', (req, res) => res.status(200).send('OK'));
app.use('/api/v1', apiRoutes);
app.use('/', routes);

// 404 Handler - Catch-all for undefined routes
app.use((req, res) => {
    res.status(404).render('404', {
        title: 'Page Not Found',
        seoTitle: 'Lost in Paradise | 404 Not Found',
        seoDescription: 'Oops! Looks like you wandered off the trail. Even the best explorers get lost in Andaman sometimes.'
    });
});

// Startup tasks (can be moved to a separate init file if needed, but keeping for compatibility)
const initApp = async () => {
    try {
        const adminExists = await Admin.findOne({ username: 'admin' });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await Admin.create({ username: 'admin', password: hashedPassword });
            console.log('Default admin created: admin / admin123');
        }

        const CalculatorConfig = require('./models/CalculatorConfig');
        const configExists = await CalculatorConfig.findOne({ isSingleton: true });
        if (!configExists) {
            await CalculatorConfig.create({
                isSingleton: true,
                activities: [
                    { id: 'scuba', name: 'Scuba Diving (Beginners)', description: '₹3,500 per person + Photography', price: 3500, isFlatRate: false },
                    { id: 'seawalk', name: 'Undersea Walk', description: '₹3,500 per person (Helmet diving)', price: 3500, isFlatRate: false },
                    { id: 'cellular', name: 'Cellular Jail Light & Sound', description: '₹300 per person (Including transfers)', price: 300, isFlatRate: false },
                    { id: 'photoshoot', name: 'Beach Photoshoot', description: '₹5,000 flat (Group cost)', price: 5000, isFlatRate: true }
                ]
            });
            console.log('Default Calculator Config created');
        }
        const Addon = require('./models/Addon');
        const addonCount = await Addon.countDocuments();
        if (addonCount === 0) {
            await Addon.insertMany([
                {
                    name: 'Professional Beach Photoshoot',
                    category: 'Photography',
                    price: 4500,
                    description: 'Capture your memories with a 2-hour professional photoshoot at Radhanagar Beach. Includes 50 edited digital copies.',
                    inclusions: ['2 Hour Session', '50 Edited Photos', 'Props Provided'],
                    imageUrl: 'https://images.unsplash.com/photo-1589149021020-2070e176378c?q=80&w=800&auto=format&fit=crop'
                },
                {
                    name: 'Candlelight Dinner at Beach',
                    category: 'Romance',
                    price: 6500,
                    description: 'A romantic private setup under the stars with a 4-course meal, wine, and personalized decor.',
                    inclusions: ['Private Beach Setup', '4-Course Dinner', 'Bottle of Wine', 'Flower Decor'],
                    imageUrl: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?q=80&w=800&auto=format&fit=crop'
                },
                {
                    name: 'Premium Scuba Dive (SSI)',
                    category: 'Adventure',
                    price: 3500,
                    description: 'Explore the vibrant marine life of Havelock with a PADI certified instructor. No swimming skills required.',
                    inclusions: ['45 Mins Dive', 'Underwater Photos & Video', 'Equipment Rental'],
                    imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=800&auto=format&fit=crop'
                }
            ]);
            console.log('Seeded default Add-ons');
        }
    } catch (err) {
        console.error('Error during startup generation:', err);
    }
};

initApp();

module.exports = app;
