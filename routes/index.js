const express = require('express');
const router = express.Router();
const websiteController = require('../controllers/websiteController');
const adminController = require('../controllers/adminController');
const mediaController = require('../controllers/mediaController');
const { isAuth } = require('../middleware/auth');

// Website Routes
router.get('/', websiteController.getHomePage);
router.get('/packages', websiteController.getPackages);
router.get('/package/:id', websiteController.getPackageById);
router.post('/book/:packageId', websiteController.postBooking);
router.post('/customize/:packageId', websiteController.postCustomizeEnquiry);
router.get('/booking/:bookingId/invoice', websiteController.getBookingInvoice);
router.get('/blogs', websiteController.getBlogs);
router.get('/blog/:slug', websiteController.getBlogBySlug);
router.get('/about', websiteController.getAboutPage);
router.get('/contact', websiteController.getContactPage);
router.get('/flights', websiteController.getFlightsPage);
router.get('/ferries', websiteController.getFerriesPage);
router.get('/add-ons', websiteController.getAddonsPage);
router.get('/trip-calculator', websiteController.getCalculatorPage);
router.post('/trip-calculator', websiteController.postCalculatorEnquiry);

router.post('/enquiry', websiteController.postEnquiry);
router.post('/newsletter', websiteController.postNewsletter);
router.get('/newsletter/unsubscribe', websiteController.getUnsubscribe);
router.get('/sitemap.xml', websiteController.getSitemap);
router.get('/thank-you', websiteController.getThankYou);

// Admin Auth Routes
router.get('/admin/login', adminController.getLogin);
router.post('/admin/login', adminController.postLogin);
router.get('/admin/logout', adminController.getLogout);

// Protected Admin Routes
router.get('/admin', isAuth, adminController.getDashboard);

// Calculator Settings
router.get('/admin/calculator-settings', isAuth, adminController.getCalculatorSettings);
router.post('/admin/calculator-settings/rates', isAuth, adminController.postUpdateCalculatorRates);
router.post('/admin/calculator-settings/activity', isAuth, adminController.postAddCalculatorActivity);
router.post('/admin/calculator-settings/activity/delete', isAuth, adminController.postDeleteCalculatorActivity);

// Home Page Settings
router.get('/admin/home-settings', isAuth, adminController.getHomeSettings);
router.post('/admin/home-settings', isAuth, adminController.postUpdateHomeSettings);

// Media Manager
router.get('/admin/media-manager', isAuth, mediaController.getMediaManager);
router.post('/admin/media/upload', isAuth, mediaController.postUploadMedia);
router.post('/admin/media/delete', isAuth, mediaController.postDeleteMedia);

router.get('/admin/package/add', isAuth, adminController.getAddPackage);
router.post('/admin/package/add', isAuth, adminController.postAddPackage);
router.get('/admin/addons', isAuth, adminController.getAddons);
router.get('/admin/add-addon', isAuth, adminController.getAddAddon);
router.post('/admin/add-addon', isAuth, adminController.postAddon);
router.post('/admin/delete-addon/:id', isAuth, adminController.deleteAddon);

router.get('/admin/blog/add', isAuth, adminController.getAddBlog);
router.post('/admin/blog/add', isAuth, adminController.postAddBlog);

router.get('/admin/package/edit/:id', isAuth, adminController.getEditPackage);
router.post('/admin/package/edit/:id', isAuth, adminController.postEditPackage);
router.post('/admin/package/delete/:id', isAuth, adminController.postDeletePackage);

router.get('/admin/blog/edit/:id', isAuth, adminController.getEditBlog);
router.post('/admin/blog/edit/:id', isAuth, adminController.postEditBlog);
router.post('/admin/blog/delete/:id', isAuth, adminController.postDeleteBlog);

router.post('/admin/booking/:id/status', isAuth, adminController.updateBookingStatus);
router.post('/admin/users/add', isAuth, adminController.postAddAdmin);
router.post('/admin/users/:id/edit', isAuth, adminController.postEditAdmin);
router.post('/admin/users/:id/delete', isAuth, adminController.postDeleteAdmin);

// Testimonial routes
router.post('/admin/testimonial/add', isAuth, adminController.postAddTestimonial);
router.post('/admin/testimonial/:id/toggle', isAuth, adminController.postToggleTestimonial);
router.post('/admin/testimonial/:id/delete', isAuth, adminController.postDeleteTestimonial);

module.exports = router;
