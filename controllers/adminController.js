const Package = require('../models/Package');
const Enquiry = require('../models/Enquiry');
const Blog = require('../models/Blog');
const Booking = require('../models/Booking');
const Admin = require('../models/Admin');
const Testimonial = require('../models/Testimonial');
const Newsletter = require('../models/Newsletter');
const { sendBlogBroadcast } = require('../service/emailService');
const bcrypt = require('bcryptjs');

exports.getLogin = (req, res) => {
    // If already logged in, redirect to dashboard
    if (req.session && req.session.adminId) {
        return res.redirect('/admin');
    }
    res.render('admin/login', { error: null });
};

exports.postLogin = async (req, res) => {
    try {
        const { username, password } = req.body;
        const admin = await Admin.findOne({ username });
        if (!admin) {
            return res.render('admin/login', { error: 'Invalid username or password' });
        }
        
        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.render('admin/login', { error: 'Invalid username or password' });
        }
        
        // Setup session
        req.session.adminId = admin.id;
        res.redirect('/admin');
        
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error during login');
    }
};

exports.getLogout = (req, res) => {
    req.session.destroy();
    res.redirect('/admin/login');
};

exports.getDashboard = async (req, res) => {
    try {
        const activeMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        
        const [packages, blogs, enquiries, bookings, admins, testimonials, monthlyEnquiriesCount] = await Promise.all([
            Package.find().sort({ createdAt: -1 }),
            Blog.find().sort({ createdAt: -1 }),
            Enquiry.find().sort({ createdAt: -1 }).limit(20),
            Booking.find().sort({ createdAt: -1 }),
            Admin.find().sort({ createdAt: -1 }),
            Testimonial.find().sort({ featured: -1, createdAt: -1 }),
            Enquiry.countDocuments({ createdAt: { $gte: activeMonthStart } })
        ]);

        // Calculate Monthly Bookings & Revenue (excluding cancelled)
        const monthlyBookings = bookings.filter(b => b.createdAt >= activeMonthStart);
        const monthlyRevenue = monthlyBookings.reduce((sum, b) => {
            return b.status !== 'Cancelled' ? sum + (b.totalPrice || 0) : sum;
        }, 0);

        // Most viewed packages
        const topPackages = [...packages].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);

        const stats = {
            monthlyBookingsCount: monthlyBookings.length,
            monthlyEnquiriesCount: monthlyEnquiriesCount,
            monthlyRevenue: monthlyRevenue,
            topPackages: topPackages
        };
        
        res.render('admin/dashboard', { 
            title: 'Admin Dashboard', 
            stats,
            packages, 
            blogs, 
            enquiries, 
            bookings, 
            admins,
            testimonials,
            error: req.query.error
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getAddPackage = (req, res) => {
    res.render('admin/add-package', { title: 'Add New Package' });
};

exports.postAddPackage = async (req, res) => {
    try {
        const { 
            name, type, destination, duration, price, 
            itineraryDays, itineraryDescs, inclusions, exclusions, featured, imageUrl 
        } = req.body;

        // Process arrays from form data
        const itineraryArray = [];
        if (Array.isArray(itineraryDays)) {
            for (let i = 0; i < itineraryDays.length; i++) {
                if (itineraryDays[i] && itineraryDescs[i]) {
                    itineraryArray.push({ day: itineraryDays[i], description: itineraryDescs[i] });
                }
            }
        } else if (itineraryDays && itineraryDescs) {
            itineraryArray.push({ day: itineraryDays, description: itineraryDescs });
        }

        const destinationsArray = destination ? destination.split(',').map(d => d.trim()) : [];
        const inclusionsArray = inclusions ? inclusions.split('\n').map(i => i.trim()).filter(i => i) : [];
        const exclusionsArray = exclusions ? exclusions.split('\n').map(e => e.trim()).filter(e => e) : [];

        const newPackage = new Package({
            name,
            type,
            destination: destinationsArray,
            duration,
            price: Number(price),
            itinerary: itineraryArray,
            inclusions: inclusionsArray,
            exclusions: exclusionsArray,
            featured: featured === 'on',
            imageUrl: imageUrl || '/images/dom_pkg.png'
        });

        await newPackage.save();
        res.redirect('/admin');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error while adding package');
    }
};

exports.getAddBlog = (req, res) => {
    res.render('admin/add-blog', { title: 'Add New Blog' });
};

exports.postAddBlog = async (req, res) => {
    try {
        const { title, content, author, imageUrl, featured } = req.body;
        
        // simple slugify
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

        const newBlog = new Blog({
            title,
            slug,
            content,
            author,
            imageUrl: imageUrl || '/images/hero_bg.png',
            featured: featured === 'on'
        });

        await newBlog.save();

        // Broadcast to newsletter subscribers
        const subscribers = await Newsletter.find();
        sendBlogBroadcast(newBlog, subscribers).catch(console.error);

        res.redirect('/admin#blogs');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error while adding blog');
    }
};

exports.getEditPackage = async (req, res) => {
    try {
        const pkg = await Package.findById(req.params.id);
        if (!pkg) return res.redirect('/admin');
        res.render('admin/edit-package', { title: 'Edit Package', pkg });
    } catch (err) {
        console.error(err);
        res.redirect('/admin');
    }
};

exports.postEditPackage = async (req, res) => {
    try {
        const { 
            name, type, destination, duration, price, 
            itineraryDays, itineraryDescs, inclusions, exclusions, featured, imageUrl 
        } = req.body;

        const itineraryArray = [];
        if (Array.isArray(itineraryDays)) {
            for (let i = 0; i < itineraryDays.length; i++) {
                if (itineraryDays[i] && itineraryDescs[i]) {
                    itineraryArray.push({ day: itineraryDays[i], description: itineraryDescs[i] });
                }
            }
        } else if (itineraryDays && itineraryDescs) {
            itineraryArray.push({ day: itineraryDays, description: itineraryDescs });
        }

        const destinationsArray = destination ? destination.split(',').map(d => d.trim()) : [];
        const inclusionsArray = inclusions ? inclusions.split('\n').map(i => i.trim()).filter(i => i) : [];
        const exclusionsArray = exclusions ? exclusions.split('\n').map(e => e.trim()).filter(e => e) : [];

        await Package.findByIdAndUpdate(req.params.id, {
            name,
            type,
            destination: destinationsArray,
            duration,
            price: Number(price),
            itinerary: itineraryArray,
            inclusions: inclusionsArray,
            exclusions: exclusionsArray,
            featured: featured === 'on',
            imageUrl: imageUrl || '/images/dom_pkg.png'
        });

        res.redirect('/admin');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error while editing package');
    }
};

exports.postDeletePackage = async (req, res) => {
    try {
        await Package.findByIdAndDelete(req.params.id);
        res.redirect('/admin');
    } catch (err) {
        console.error(err);
        res.redirect('/admin');
    }
};

exports.getEditBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.redirect('/admin#blogs');
        res.render('admin/edit-blog', { title: 'Edit Blog', blog });
    } catch (err) {
        console.error(err);
        res.redirect('/admin#blogs');
    }
};

exports.postEditBlog = async (req, res) => {
    try {
        const { title, content, author, imageUrl, featured, isPublished } = req.body;
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

        const updatedBlog = await Blog.findByIdAndUpdate(req.params.id, {
            title,
            slug,
            content,
            author,
            imageUrl: imageUrl || '/images/hero_bg.png',
            featured: featured === 'on',
            isPublished: isPublished === 'on'
        });

        // If it was just published, broadcast
        if (isPublished === 'on') {
            const subscribers = await Newsletter.find();
            sendBlogBroadcast(updatedBlog, subscribers).catch(console.error);
        }

        res.redirect('/admin#blogs');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error while editing blog');
    }
};

exports.postDeleteBlog = async (req, res) => {
    try {
        await Blog.findByIdAndDelete(req.params.id);
        res.redirect('/admin#blogs');
    } catch (err) {
        console.error(err);
        res.redirect('/admin#blogs');
    }
};

exports.updateBookingStatus = async (req, res) => {
    try {
        const bookingId = req.params.id;
        const newStatus = req.body.status;
        await Booking.findByIdAndUpdate(bookingId, { status: newStatus });
        res.redirect('/admin#bookings');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error updating booking');
    }
};

exports.postAddAdmin = async (req, res) => {
    try {
        const { username, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        await Admin.create({ username, password: hashedPassword });
        res.redirect('/admin#admins');
    } catch (err) {
        console.error(err);
        res.redirect('/admin?error=Failed to add admin. Username might already exist.#admins');
    }
};

exports.postEditAdmin = async (req, res) => {
    try {
        const adminId = req.params.id;
        const { username, password } = req.body;
        
        let updateData = { username };
        if (password && password.trim() !== '') {
            updateData.password = await bcrypt.hash(password, 10);
        }
        
        await Admin.findByIdAndUpdate(adminId, updateData);
        res.redirect('/admin#admins');
    } catch (err) {
        console.error(err);
        res.redirect('/admin?error=Failed to edit admin#admins');
    }
};

exports.postDeleteAdmin = async (req, res) => {
    try {
        const adminId = req.params.id;
        const totalAdmins = await Admin.countDocuments();
        
        if (totalAdmins <= 1) {
            return res.redirect('/admin?error=Cannot delete the final administrator account.#admins');
        }
        
        await Admin.findByIdAndDelete(adminId);
        res.redirect('/admin#admins');
    } catch (err) {
        console.error(err);
        res.redirect('/admin?error=Failed to delete admin#admins');
    }
};

// =============================================
// TESTIMONIAL CRUD
// =============================================

exports.postAddTestimonial = async (req, res) => {
    try {
        const { name, location, rating, review, packageName, avatarColor, featured } = req.body;
        await Testimonial.create({
            name: name.trim(),
            location: location || 'India',
            rating: Math.min(5, Math.max(1, Number(rating) || 5)),
            review: review.trim(),
            packageName: packageName ? packageName.trim() : '',
            avatarColor: avatarColor || '#0d9488',
            isPublished: true,
            featured: featured === 'on'
        });
        res.redirect('/admin#testimonials');
    } catch (err) {
        console.error(err);
        res.redirect('/admin?error=Failed to add testimonial#testimonials');
    }
};

exports.postToggleTestimonial = async (req, res) => {
    try {
        const t = await Testimonial.findById(req.params.id);
        if (t) {
            t.isPublished = !t.isPublished;
            await t.save();
        }
        res.redirect('/admin#testimonials');
    } catch (err) {
        console.error(err);
        res.redirect('/admin#testimonials');
    }
};

exports.postDeleteTestimonial = async (req, res) => {
    try {
        await Testimonial.findByIdAndDelete(req.params.id);
        res.redirect('/admin#testimonials');
    } catch (err) {
        console.error(err);
        res.redirect('/admin#testimonials');
    }
};

// ----------------------------------------------------
// Trip Calculator Settings
// ----------------------------------------------------

const CalculatorConfig = require('../models/CalculatorConfig');

exports.getCalculatorSettings = async (req, res) => {
    try {
        let config = await CalculatorConfig.findOne({ isSingleton: true });
        if (!config) {
            // Failsafe if DB wasn't seeded
            config = await CalculatorConfig.create({ isSingleton: true, activities: [] });
        }
        res.render('admin/calculator-settings', { title: 'Trip Calculator Settings', config, error: req.query.error, success: req.query.success });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error loading calculator settings');
    }
};

exports.postUpdateCalculatorRates = async (req, res) => {
    try {
        const { 
            hotelBudget, hotelStandard, hotelLuxury,
            ferryHavelock, ferryNeil, ferryDiglipur,
            cabPerDay, taxPercentage
        } = req.body;

        await CalculatorConfig.findOneAndUpdate(
            { isSingleton: true },
            {
                hotelRates: {
                    budget: Number(hotelBudget),
                    standard: Number(hotelStandard),
                    luxury: Number(hotelLuxury)
                },
                ferryRates: {
                    havelock: Number(ferryHavelock),
                    neil: Number(ferryNeil),
                    diglipur: Number(ferryDiglipur)
                },
                cabPerDay: Number(cabPerDay),
                taxPercentage: Number(taxPercentage)
            }
        );
        res.redirect('/admin/calculator-settings?success=rates');
    } catch (err) {
        console.error(err);
        res.redirect('/admin/calculator-settings?error=rates_failed');
    }
};

exports.postAddCalculatorActivity = async (req, res) => {
    try {
        const { id, name, description, price, isFlatRate } = req.body;
        
        const config = await CalculatorConfig.findOne({ isSingleton: true });
        if (config) {
            if (!config.activities) config.activities = [];
            config.activities.push({ 
                id: id.toLowerCase().replace(/[^a-z0-9]/g, ''), 
                name, 
                description, 
                price: Number(price), 
                isFlatRate: isFlatRate === 'on',
                _id: Math.random().toString(36).substr(2, 9) // Simple unique ID for sub-document
            });
            await CalculatorConfig.findByIdAndUpdate(config.id, { activities: config.activities });
        }
        res.redirect('/admin/calculator-settings?success=activity_added');
    } catch (err) {
        console.error(err);
        res.redirect('/admin/calculator-settings?error=activity_failed');
    }
};

exports.postDeleteCalculatorActivity = async (req, res) => {
    try {
        const { activityId } = req.body;
        const config = await CalculatorConfig.findOne({ isSingleton: true });
        if (config && config.activities) {
            config.activities = config.activities.filter(a => a._id !== activityId);
            await CalculatorConfig.findByIdAndUpdate(config.id, { activities: config.activities });
        }
        res.redirect('/admin/calculator-settings?success=activity_deleted');
    } catch (err) {
        console.error(err);
        res.redirect('/admin/calculator-settings?error=delete_failed');
    }
};

exports.getAddons = async (req, res) => {
    try {
        const Addon = require('../models/Addon');
        const addons = await Addon.find().sort({ createdAt: -1 });
        res.render('admin/addons', { addons, user: req.user });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getAddAddon = (req, res) => {
    res.render('admin/add-addon', { user: req.user });
};

exports.postAddon = async (req, res) => {
    try {
        const Addon = require('../models/Addon');
        const { name, category, price, description, imageUrl, inclusions } = req.body;
        
        await Addon.create({
            name,
            category,
            price,
            description,
            imageUrl,
            inclusions: inclusions.split(',').map(i => i.trim()),
            isActive: true
        });

        res.redirect('/admin/addons');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.deleteAddon = async (req, res) => {
    try {
        const Addon = require('../models/Addon');
        await Addon.findByIdAndDelete(req.params.id);
        res.redirect('/admin/addons');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// ----------------------------------------------------
// Home Page Settings
// ----------------------------------------------------

const HomeSettings = require('../models/HomeSettings');

exports.getHomeSettings = async (req, res) => {
    try {
        const settings = await HomeSettings.getSettings();
        res.render('admin/home-settings', { 
            title: 'Home Page Settings', 
            settings, 
            error: req.query.error, 
            success: req.query.success 
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error loading home settings');
    }
};

exports.postUpdateHomeSettings = async (req, res) => {
    try {
        const { 
            heroImages, heroTagline, heroTitlePart1, 
            heroTitlePart2, heroTitlePart3, heroSubtitle 
        } = req.body;

        const imagesArray = heroImages.split(',').map(img => img.trim()).filter(img => img !== '');

        await HomeSettings.findOneAndUpdate(
            { isSingleton: true },
            {
                heroImages: imagesArray,
                heroTagline,
                heroTitlePart1,
                heroTitlePart2,
                heroTitlePart3,
                heroSubtitle,
                updatedAt: new Date().toISOString()
            }
        );

        res.redirect('/admin/home-settings?success=updated');
    } catch (err) {
        console.error(err);
        res.redirect('/admin/home-settings?error=update_failed');
    }
};
