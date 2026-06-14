const express = require('express');
const router = express.Router();
const Package = require('../models/Package');
const Addon = require('../models/Addon');
const HomeSettings = require('../models/HomeSettings');
const Testimonial = require('../models/Testimonial');
const Enquiry = require('../models/Enquiry');
const Blog = require('../models/Blog');
const Booking = require('../models/Booking');
const CalculatorConfig = require('../models/CalculatorConfig');

// GET all packages
router.get('/packages', async (req, res) => {
    try {
        const packages = await Package.find({});
        res.json({ success: true, data: packages });
    } catch (error) {
        console.error('Error fetching packages:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// GET a specific package by ID
router.get('/packages/:id', async (req, res) => {
    try {
        const pkg = await Package.findById(req.params.id);
        if (!pkg) {
            return res.status(404).json({ success: false, message: 'Package not found' });
        }
        res.json({ success: true, data: pkg });
    } catch (error) {
        console.error('Error fetching package:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// GET all addons
router.get('/addons', async (req, res) => {
    try {
        const addons = await Addon.find({});
        res.json({ success: true, data: addons });
    } catch (error) {
        console.error('Error fetching addons:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// GET home settings and testimonials
router.get('/home', async (req, res) => {
    try {
        const settings = await HomeSettings.getSettings();
        const testimonials = await Testimonial.find({ isActive: true });
        res.json({ success: true, data: { settings, testimonials } });
    } catch (error) {
        console.error('Error fetching home data:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// POST new enquiry
router.post('/enquiry', async (req, res) => {
    try {
        const { name, email, phone, message, type } = req.body;
        
        const newEnquiry = await Enquiry.create({
            name,
            email,
            phone,
            message,
            type: type || 'General',
            status: 'New',
            createdAt: new Date().toISOString()
        });
        
        res.status(201).json({ success: true, data: newEnquiry, message: 'Enquiry submitted successfully' });
    } catch (error) {
        console.error('Error saving enquiry:', error);
        res.status(500).json({ success: false, message: 'Failed to submit enquiry' });
    }
});

// GET all blogs
router.get('/blogs', async (req, res) => {
    try {
        const blogs = await Blog.find({});
        res.json({ success: true, data: blogs });
    } catch (error) {
        console.error('Error fetching blogs:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// GET specific blog by slug
router.get('/blogs/:slug', async (req, res) => {
    try {
        const blog = await Blog.findOne({ slug: req.params.slug });
        if (!blog) {
            return res.status(404).json({ success: false, message: 'Blog not found' });
        }
        res.json({ success: true, data: blog });
    } catch (error) {
        console.error('Error fetching blog:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// POST new booking
router.post('/bookings', async (req, res) => {
    try {
        const bookingData = { ...req.body, createdAt: new Date().toISOString(), status: 'Pending' };
        const newBooking = await Booking.create(bookingData);
        res.status(201).json({ success: true, data: newBooking, message: 'Booking submitted successfully' });
    } catch (error) {
        console.error('Error saving booking:', error);
        res.status(500).json({ success: false, message: 'Failed to submit booking' });
    }
});

// GET calculator config
router.get('/calculator-config', async (req, res) => {
    try {
        const config = await CalculatorConfig.findOne({});
        res.json({ success: true, data: config });
    } catch (error) {
        console.error('Error fetching calculator config:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

module.exports = router;
