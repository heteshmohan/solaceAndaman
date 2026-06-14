const Package = require('../models/Package');
const crypto = require('crypto');
const Enquiry = require('../models/Enquiry');
const Booking = require('../models/Booking');
const Blog = require('../models/Blog');
const Testimonial = require('../models/Testimonial');
const HomeSettings = require('../models/HomeSettings');
const Newsletter = require('../models/Newsletter');
const PDFDocument = require('pdfkit');
const { generateInvoicePDF } = require('../service/pdfService');
const { sendBookingConfirmation, sendEnquiryNotification, sendNewsletterWelcome } = require('../service/emailService');

// Helper: fetch published testimonials (reused across controllers)
async function getTestimonials() {
    return Testimonial.find({ isPublished: true }).sort({ featured: -1, sortOrder: 1, createdAt: -1 }).limit(9);
}

exports.getHomePage = async (req, res) => {
    try {
        const [featuredPackages, latestBlogs, testimonials, homeSettings] = await Promise.all([
            Package.find({ featured: true }).limit(3),
            Blog.find({ isPublished: true }).sort({ createdAt: -1 }).limit(3),
            getTestimonials(),
            HomeSettings.getSettings()
        ]);

        res.render('index', {
            title: 'Home',
            packages: featuredPackages,
            blogs: latestBlogs,
            testimonials,
            homeSettings,
            seoTitle: homeSettings.seoTitle || 'Best Andaman Tour Packages 2025 | Honeymoon, Family & Adventure | Solace Andaman',
            seoDescription: homeSettings.seoDescription || 'Book the best Andaman tour packages from ₹12,999. Honeymoon packages, family trips & adventure tours to Havelock, Neil Island & Port Blair. Local experts, guaranteed best price.',
            seoKeywords: 'Andaman tour packages, Andaman honeymoon packages, Andaman holiday packages, Port Blair tour, Havelock Island packages, Neil Island tour, Andaman travel packages 2025, cheap Andaman packages, best Andaman tour operator, Andaman and Nicobar tour',
            currentUrl: 'https://solaceandaman.com/'
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getPackages = async (req, res) => {
    try {
        const { minPrice, maxPrice, type } = req.query;
        let filter = {};
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }
        if (type) { filter.type = type; }

        const [packages, testimonials] = await Promise.all([
            Package.find(filter),
            getTestimonials()
        ]);
        res.render('packages', {
            title: 'Tour Packages',
            packages,
            testimonials,
            query: req.query,
            seoTitle: 'Explore Tour Packages | Solace Andaman',
            seoDescription: 'Browse our extensive list of customized Andaman travel packages. From family vacations to romantic honeymoons in Havelock and Neil Island.',
            currentUrl: 'https://solaceandaman.com/packages'
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getPackageById = async (req, res) => {
    try {
        const pkg = await Package.findById(req.params.id);
        if (pkg) {
            pkg.views = (pkg.views || 0) + 1;
            await Package.findByIdAndUpdate(pkg.id, { views: pkg.views });
        }
        const testimonials = await getTestimonials();
        if (!pkg) return res.status(404).send('Package not found');
        res.render('package', {
            title: pkg.name,
            pkg,
            testimonials,
            bookingSuccessId: req.query.bookingSuccessId,
            customizeSuccess: req.query.customizeSuccess === 'true',
            seoTitle: `${pkg.name} - ${pkg.duration} | Solace Andaman`,
            seoDescription: `Book the ${pkg.name}. Enjoy ${pkg.duration} of exquisite travel in the Andaman islands for ₹${pkg.price}.`,
            ogImage: pkg.imageUrl,
            currentUrl: `https://solaceandaman.com/package/${pkg.id}`
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.postBooking = async (req, res) => {
    try {
        const pkgId = req.params.packageId;
        const pkg = await Package.findById(pkgId);
        if (!pkg) return res.status(404).send('Package not found');

        const { travelDate, travelers, customerName, email, phone } = req.body;
        const numberOfTravelers = Number(travelers);
        const totalPrice = pkg.price * numberOfTravelers;

        const booking = await Booking.create({
            packageId: pkg.id,
            packageName: pkg.name,
            customerName,
            email,
            phone,
            travelDate,
            travelers: numberOfTravelers,
            totalPrice
        });

        // Send confirmation email asynchronously (do not block the response)
        sendBookingConfirmation(booking, pkg).catch(console.error);

        res.redirect(`/thank-you?type=booking&id=${booking.id}`);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error while processing booking');
    }
};

// exports.getBookingInvoice = async (req, res) => {
//     try {
//         const booking = await Booking.findById(req.params.bookingId);
//         if (!booking) return res.status(404).send('Booking not found');

//         // Create PDF Document
//         const doc = new PDFDocument({ margin: 50 });

//         const filename = `Booking_Ticket_${booking._id}.pdf`;
//         res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
//         res.setHeader('Content-type', 'application/pdf');

//         doc.pipe(res);

//         // PDF Design Header
//         doc.fillColor('#0d9488') // Teal-600
//             .fontSize(28)
//             .text('Solace Andaman', { align: 'center' });

//         doc.moveDown();
//         doc.fillColor('#334155') // Slate text
//             .fontSize(16)
//             .text('Booking Confirmation Invoice', { align: 'center' });

//         doc.moveDown(2);

//         // Booking Info
//         doc.fontSize(12)
//             .fillColor('#0f172a');

//         doc.text(`Booking ID: ${booking._id}`);
//         doc.text(`Date of Booking: ${new Date(booking.createdAt).toLocaleDateString()}`);
//         doc.text(`Status: ${booking.status.toUpperCase()}`);

//         doc.moveDown(1.5);

//         // Customer Info
//         doc.fontSize(14).fillColor('#0d9488').text('Customer Details:');
//         doc.fontSize(12).fillColor('#0f172a');
//         doc.text(`Name: ${booking.customerName}`);
//         doc.text(`Email: ${booking.email}`);
//         doc.text(`Phone: ${booking.phone}`);

//         doc.moveDown(1.5);

//         // Package Info
//         doc.fontSize(14).fillColor('#0d9488').text('Trip Details:');
//         doc.fontSize(12).fillColor('#0f172a');
//         doc.text(`Package Name: ${booking.packageName}`);
//         doc.text(`Travel Date: ${new Date(booking.travelDate).toLocaleDateString()}`);
//         doc.text(`Number of Travelers: ${booking.travelers}`);

//         doc.moveDown(2);

//         // Total Price Box
//         doc.rect(50, doc.y, 500, 40).fillAndStroke('#eff6ff', '#0d9488');
//         doc.fillColor('#0f172a')
//             .fontSize(16)
//             .text(`Total Price: Rs. ${booking.totalPrice.toLocaleString('en-IN')}`, 60, doc.y - 28, { align: 'left' });

//         doc.moveDown(3);

//         // Footer message
//         doc.fontSize(10)
//             .fillColor('#64748b')
//             .text('Thank you for choosing Solace Andaman! A member of our team will reach out to you shortly to finalize the travel arrangements.', { align: 'center' });

//         doc.end();

//     } catch (err) {
//         console.error(err);
//         res.status(500).send('Server Error generating PDF');
//     }
// };


exports.getBookingInvoice = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.bookingId);
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        const filename = `Invoice_${booking.id}.pdf`;

        // Set proper headers for a standard PDF download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

        // Handle potential stream errors
        res.on('error', (err) => {
            console.error('Stream error during PDF generation:', err);
            // Once headers are sent, you can't send a 500 status, 
            // but logging it ensures you are aware of the drop.
        });

        // Pass the data and the response stream to the service
        generateInvoicePDF(booking, res);

    } catch (err) {
        console.error('Error fetching booking for invoice:', err);
        res.status(500).json({ error: 'Internal server error while generating invoice' });
    }
};

exports.getBlogs = async (req, res) => {
    try {
        const { category } = req.query;
        let query = {};
        if (category) {
            query.category = category;
        }

        const [blogs, testimonials] = await Promise.all([
            Blog.find(query).sort({ createdAt: -1 }),
            getTestimonials()
        ]);

        // Get unique categories for the filter sidebar
        const allBlogs = await Blog.find();
        const categories = [...new Set(allBlogs.map(b => b.category).filter(Boolean))];

        res.render('blogs', {
            title: category ? `${category} Guides` : 'Travel Blog',
            blogs,
            categories,
            activeCategory: category || 'All',
            testimonials,
            seoTitle: category ? `${category} Andaman Guides | Solace Andaman` : 'Andaman Travel Blog & Guides | Solace Andaman',
            seoDescription: 'Read the latest travel guides, tips, and articles about visiting the Andaman Islands. Find out the best time to visit and top attractions.',
            currentUrl: 'https://solaceandaman.com/blogs'
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getBlogBySlug = async (req, res) => {
    try {
        const blog = await Blog.findOne({ slug: req.params.slug });
        if (!blog) return res.status(404).send('Blog not found');

        const [testimonials, allRelatedBlogs] = await Promise.all([
            getTestimonials(),
            Blog.find({ category: blog.category })
        ]);

        const relatedBlogs = allRelatedBlogs
            .filter(b => b.slug !== blog.slug)
            .slice(0, 3);

        // Calculate reading time (roughly 200 words per minute)
        const content = blog.content || '';
        const wordCount = content.replace(/<[^>]*>?/gm, '').split(/\s+/).length;
        const readingTime = Math.ceil(wordCount / 200) || 5;

        res.render('blog', {
            title: blog.title,
            blog,
            relatedBlogs,
            readingTime,
            testimonials,
            seoTitle: `${blog.title} | Solace Andaman Blog`,
            seoDescription: blog.content.replace(/<[^>]*>?/gm, '').substring(0, 160),
            ogType: 'article',
            ogImage: blog.imageUrl,
            currentUrl: `https://solaceandaman.com/blog/${blog.slug}`
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getFerriesPage = async (req, res) => {
    try {
        const { getFerryData } = require('../service/ferryService');
        const [testimonials, ferries] = await Promise.all([
            getTestimonials(),
            getFerryData()
        ]);

        res.render('ferries', {
            title: 'Andaman Ferry Schedules',
            testimonials,
            ferries,
            seoTitle: 'Andaman Ferry Schedules & Timings 2024-25 | Makruzz, Nautika, Green Ocean',
            seoDescription: 'Check real daily timings for private ferries between Port Blair, Havelock, and Neil Island. Stay updated with the 2024-25 high-season schedule.',
            currentUrl: 'https://solaceandaman.com/ferries'
        });
    } catch (err) {
        console.error('[FerriesPage]', err);
        res.status(500).send('Server Error');
    }
};

exports.getAddonsPage = async (req, res) => {
    try {
        const Addon = require('../models/Addon');
        const [testimonials, addons] = await Promise.all([
            getTestimonials(),
            Addon.find({ isActive: { $ne: false } }).sort({ category: 1 })
        ]);

        res.render('addons', {
            title: 'Experiences & Add-ons',
            testimonials,
            addons,
            seoTitle: 'Andaman Experience Marketplace | Photoshoots, Scuba, Beach Dinners',
            seoDescription: 'Enhance your Andaman trip with premium add-ons. Book beach photoshoots, romantic dinners, and adventure activities at Solace Andaman.',
            currentUrl: 'https://solaceandaman.com/add-ons'
        });
    } catch (err) {
        console.error('[AddonsPage]', err);
        res.status(500).send('Server Error');
    }
};

exports.getCalculatorPage = async (req, res) => {
    try {
        const CalculatorConfig = require('../models/CalculatorConfig');
        const [testimonials, config] = await Promise.all([
            getTestimonials(),
            CalculatorConfig.findOne({ isSingleton: true })
        ]);
        
        res.render('calculator', {
            title: 'Trip Cost Calculator',
            testimonials,
            config: config || {}, // Pass dynamic config array to frontend
            seoTitle: 'Andaman Trip Cost Calculator | Budget Planner | Solace Andaman',
            seoDescription: 'Plan your budget for an Andaman holiday. Use our free interactive trip cost calculator to estimate expenses for hotels, ferries, and activities.',
            currentUrl: 'https://solaceandaman.com/trip-calculator'
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getFlightsPage = async (req, res) => {
    try {
        const { getWeeklySchedule } = require('../service/flightService');
        const [testimonials, schedule] = await Promise.all([
            getTestimonials(),
            getWeeklySchedule()
        ]);

        res.render('flights', {
            title: 'Flight Schedules',
            testimonials,
            arrivals: schedule.arrivals,
            departures: schedule.departures,
            seoTitle: 'Port Blair Flight Schedules & Timings 2024-25 | Solace Andaman',
            seoDescription: 'Accurate weekly flight timings for Port Blair (IXZ). View standard departure and arrival schedules for IndiGo, Air India, SpiceJet and more.',
            currentUrl: 'https://solaceandaman.com/flights'
        });
    } catch (err) {
        console.error('[FlightsPage]', err);
        res.status(500).send('Server Error');
    }
};


exports.getAboutPage = async (req, res) => {
    try {
        const testimonials = await getTestimonials();
        res.render('about', {
            title: 'About Us',
            testimonials,
            seoTitle: 'About Solace Andaman | Our Story',
            seoDescription: 'Learn about Solace Andaman, the highest quality Destination Management Company operating across Port Blair, Havelock, and Neil Island.',
            currentUrl: 'https://solaceandaman.com/about'
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getContactPage = async (req, res) => {
    try {
        const testimonials = await getTestimonials();
        res.render('contact', {
            title: 'Contact Us',
            testimonials,
            success: req.query.success,
            seoTitle: 'Contact Solace Andaman | Let\'s Plan Your Trip',
            seoDescription: 'Get in touch with the travel experts at Solace Andaman to customize your perfect island vacation.',
            currentUrl: 'https://solaceandaman.com/contact'
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getThankYou = (req, res) => {
    res.render('thankyou', {
        title: 'Thank You',
        query: req.query,
        seoTitle: 'Thank You | Solace Andaman',
        seoDescription: 'Your enquiry has been received. The Solace Andaman team will be in touch shortly.',
        currentUrl: 'https://solaceandaman.com/thank-you'
    });
};

exports.postCalculatorEnquiry = async (req, res) => {
    try {
        const { name, email, phone, estimatedBudget, travelersTotal, nights, hotelClass } = req.body;
        
        // Construct a structured message for the admin dashboard
        const message = `[LEAD FROM TRIP CALCULATOR]
Requested Budget: ₹${estimatedBudget}
Travelers: ${travelersTotal}
Duration: ${nights} Nights
Preferred Accommodation: ${hotelClass}
        
Please build a customized itinerary based on these parameters.`;

        await Enquiry.create({ 
            name, 
            email, 
            phone, 
            message,
            enquiryType: 'custom_trip',
            budget: `₹${estimatedBudget}`,
            travelers: travelersTotal
        });
        
        sendEnquiryNotification({ 
            name, email, phone, message, 
            enquiryType: 'custom_trip', budget: `₹${estimatedBudget}`, travelers: travelersTotal 
        }).catch(console.error);
        
        // Redirect to a success anchor or query param
        res.redirect('/thank-you?type=calculator');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error capturing calculator lead');
    }
};

exports.postEnquiry = async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;
        const enquiry = await Enquiry.create({ name, email, phone, message, enquiryType: 'general' });
        sendEnquiryNotification(enquiry).catch(console.error);
        res.redirect('/thank-you?type=enquiry');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.postCustomizeEnquiry = async (req, res) => {
    try {
        const { packageId } = req.params;
        const { name, email, phone, travelDate, travelers, budget, tripType, message } = req.body;

        // Look up the package name for context
        const pkg = await Package.findById(packageId);
        const packageName = pkg ? pkg.name : 'Unknown Package';

        await Enquiry.create({
            name,
            email,
            phone,
            message: message || `Custom trip request for ${packageName}`,
            enquiryType: 'custom_trip',
            packageName,
            travelDate,
            travelers: Number(travelers) || 1,
            budget,
            tripType
        });

        sendEnquiryNotification({
            name, email, phone, message: message || `Custom trip request for ${packageName}`,
            enquiryType: 'custom_trip', packageName, travelDate, travelers: Number(travelers) || 1, budget, tripType
        }).catch(console.error);

        // Redirect back with success flag
        res.redirect(`/thank-you?type=customize`);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error while submitting custom trip request');
    }
};

exports.getSitemap = async (req, res) => {
    try {
        const hostname = 'https://solaceandaman.com';
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

        // Static URLs
        const staticRoutes = [
            '/', 
            '/packages', 
            '/blogs', 
            '/about', 
            '/contact', 
            '/trip-calculator', 
            '/ferries', 
            '/flights', 
            '/add-ons'
        ];
        staticRoutes.forEach(route => {
            xml += `  <url>\n    <loc>${hostname}${route}</loc>\n    <changefreq>daily</changefreq>\n    <priority>${route === '/' ? '1.0' : '0.8'}</priority>\n  </url>\n`;
        });

        // Dynamic Packages
        const packages = await Package.find();
        packages.forEach(pkg => {
            const lastMod = pkg.updatedAt ? `\n    <lastmod>${new Date(pkg.updatedAt).toISOString().split('T')[0]}</lastmod>` : '';
            xml += `  <url>\n    <loc>${hostname}/package/${pkg.id}</loc>${lastMod}\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
        });

        // Dynamic Blogs
        const blogs = await Blog.find();
        blogs.forEach(blog => {
            const lastMod = blog.updatedAt ? `\n    <lastmod>${new Date(blog.updatedAt).toISOString().split('T')[0]}</lastmod>` : '';
            xml += `  <url>\n    <loc>${hostname}/blog/${blog.slug}</loc>${lastMod}\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
        });

        xml += '</urlset>';

        res.header('Content-Type', 'application/xml');
        res.send(xml);
    } catch (err) {
        console.error('Error generating sitemap:', err);
        res.status(500).end();
    }
};
exports.postNewsletter = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Check if already subscribed
        const existing = await Newsletter.findOne({ email });
        if (existing) {
            return res.json({ success: true, message: 'Already subscribed!' });
        }

        await Newsletter.create({ email });
        
        // Send welcome email asynchronously
        sendNewsletterWelcome(email).catch(console.error);

        res.json({ success: true, message: 'Thank you for subscribing!' });
    } catch (err) {
        console.error('Newsletter error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
exports.getUnsubscribe = async (req, res) => {
    try {
        const { email, token } = req.query;
        if (!email || !token) {
            return res.status(400).send('Invalid request');
        }

        const secret = process.env.DB_SECRET || 'solace_andaman_fallback_secret';
        const expectedToken = crypto.createHash('sha256').update(email + secret).digest('hex');

        if (token !== expectedToken) {
            return res.status(403).send('Invalid or expired token');
        }

        await Newsletter.deleteMany({ email });

        res.render('thankyou', {
            title: 'Unsubscribed',
            message: 'You have been successfully unsubscribed from the Andaman Journal Brief.',
            type: 'unsubscribe'
        });
    } catch (err) {
        console.error('Unsubscribe error:', err);
        res.status(500).send('Server error');
    }
};
