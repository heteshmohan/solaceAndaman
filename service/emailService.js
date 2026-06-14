const nodemailer = require('nodemailer');
const crypto = require('crypto');
const { generateInvoicePDF } = require('./pdfService');
const { PassThrough } = require('stream');

// Helper to generate a secure unsubscribe token
function getUnsubscribeToken(email) {
    const secret = process.env.DB_SECRET || 'solace_andaman_fallback_secret';
    return crypto.createHash('sha256').update(email + secret).digest('hex');
}

function getUnsubscribeUrl(email) {
    const token = getUnsubscribeToken(email);
    const baseUrl = process.env.BASE_URL || 'https://solaceandaman.com';
    return `${baseUrl}/newsletter/unsubscribe?email=${encodeURIComponent(email)}&token=${token}`;
}

// Configure the transport using GoDaddy/Workspace settings
// Make sure to add these to your .env file
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtpout.secureserver.net',
    port: process.env.SMTP_PORT || 465,
    secure: true, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER || 'me@solaceandaman.com',
        pass: process.env.SMTP_PASS // Add this to your .env
    }
});

/**
 * Send booking confirmation email to user and admin
 */
async function sendBookingConfirmation(booking, packageData) {
    const adminEmail = 'me@solaceandaman.com';
    const userEmail = booking.email;

    const emailSubject = `Booking Confirmation: ${booking.packageName} - Solace Andaman`;

    const htmlContent = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
        <h2 style="color: #0d9488; text-align: center;">Solace Andaman</h2>
        <h3 style="text-align: center;">Booking Confirmation</h3>
        
        <p>Dear ${booking.customerName},</p>
        <p>Thank you for choosing Solace Andaman! We have received your booking request for the <strong>${booking.packageName}</strong>. Our team will contact you shortly to finalize your itinerary and next steps.</p>
        
        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
        
        <h4>Booking Details:</h4>
        <ul>
            <li><strong>Booking ID:</strong> ${booking.id || booking._id}</li>
            <li><strong>Package:</strong> ${booking.packageName}</li>
            <li><strong>Travel Date:</strong> ${booking.travelDate}</li>
            <li><strong>Travelers:</strong> ${booking.travelers}</li>
            <li><strong>Total Price:</strong> ₹${booking.totalPrice.toLocaleString('en-IN')}</li>
        </ul>

        <h4>Contact Information Provided:</h4>
        <ul>
            <li><strong>Name:</strong> ${booking.customerName}</li>
            <li><strong>Email:</strong> ${booking.email}</li>
            <li><strong>Phone:</strong> ${booking.phone}</li>
        </ul>

        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
        <p style="text-align: center; font-size: 12px; color: #777;">
            If you have any questions, feel free to reply to this email or reach out to us at +91 86675 52304.
        </p>
    </div>
    `;

    try {
        // Generate PDF into a stream for attachment
        const pdfStream = new PassThrough();
        generateInvoicePDF(booking, pdfStream);

        // Send email
        const info = await transporter.sendMail({
            from: `"Solace Andaman" <${process.env.SMTP_USER || 'me@solaceandaman.com'}>`, // sender address
            to: `${userEmail}, ${adminEmail}`, // list of receivers
            subject: emailSubject,
            html: htmlContent,
            attachments: [
                {
                    filename: `Booking_Ticket_${booking.id || booking._id}.pdf`,
                    content: pdfStream,
                    contentType: 'application/pdf'
                }
            ]
        });

        console.log("Message sent: %s", info.messageId);
        return true;
    } catch (error) {
        console.error("Error sending booking email:", error);
        return false;
    }
}

/**
 * Send enquiry notification email to admin and auto-reply to user
 */
async function sendEnquiryNotification(enquiry) {
    const adminEmail = 'me@solaceandaman.com';
    const userEmail = enquiry.email;
    const typeLabel = enquiry.enquiryType === 'custom_trip' ? 'Custom Trip Enquiry' : 'General Enquiry';
    
    const adminSubject = `New ${typeLabel} from ${enquiry.name} - Solace Andaman`;
    const userSubject = `We've received your ${typeLabel} - Solace Andaman`;

    // Admin email body
    const adminHtml = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h3>New ${typeLabel} Received</h3>
        <ul>
            <li><strong>Name:</strong> ${enquiry.name}</li>
            <li><strong>Email:</strong> ${enquiry.email}</li>
            <li><strong>Phone:</strong> ${enquiry.phone}</li>
            ${enquiry.packageName ? `<li><strong>Package:</strong> ${enquiry.packageName}</li>` : ''}
            ${enquiry.travelDate ? `<li><strong>Travel Date:</strong> ${enquiry.travelDate}</li>` : ''}
            ${enquiry.travelers ? `<li><strong>Travelers:</strong> ${enquiry.travelers}</li>` : ''}
            ${enquiry.budget ? `<li><strong>Budget:</strong> ${enquiry.budget}</li>` : ''}
        </ul>
        <h4>Message/Details:</h4>
        <p style="white-space: pre-wrap;">${enquiry.message || 'No additional message provided.'}</p>
    </div>`;

    // User auto-reply body
    const userHtml = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h3>Thank you for reaching out to Solace Andaman!</h3>
        <p>Dear ${enquiry.name},</p>
        <p>We have successfully received your ${typeLabel.toLowerCase()}. One of our local Andaman travel experts will review your details and get back to you within 24 hours.</p>
        <p>Best regards,<br>The Solace Andaman Team</p>
    </div>`;

    try {
        // Send to Admin
        await transporter.sendMail({
            from: `"Solace Andaman" <${process.env.SMTP_USER || 'me@solaceandaman.com'}>`,
            to: adminEmail,
            subject: adminSubject,
            html: adminHtml,
        });

        // Send to User
        if (userEmail) {
            await transporter.sendMail({
                from: `"Solace Andaman" <${process.env.SMTP_USER || 'me@solaceandaman.com'}>`,
                to: userEmail,
                subject: userSubject,
                html: userHtml,
            });
        }
        return true;
    } catch (error) {
        console.error("Error sending enquiry email:", error);
        return false;
    }
}

async function sendNewsletterWelcome(email) {
    const adminEmail = process.env.ADMIN_EMAIL || 'me@solaceandaman.com';

    const adminHtml = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h3>New Newsletter Subscriber</h3>
        <p>A new user has subscribed to the Andaman Journal Brief:</p>
        <p><strong>Email:</strong> ${email}</p>
    </div>`;

    const unsubscribeUrl = getUnsubscribeUrl(email);

    const userHtml = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #334155; line-height: 1.6;">
        <h2 style="color: #0284c7;">Welcome to the Andaman Journal!</h2>
        <p>Thank you for subscribing to <strong>The Brief</strong>. You're now part of an exclusive group of travelers who get the best Andaman secrets, luxury guides, and local stories delivered straight to their inbox.</p>
        <p>Stay tuned for our next edition!</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="font-size: 12px; color: #94a3b8;">
            You are receiving this because you signed up at solaceandaman.com. <br>
            Solace Andaman, Port Blair, Andaman & Nicobar Islands. <br>
            <a href="${unsubscribeUrl}" style="color: #94a3b8; text-decoration: underline;">Unsubscribe from this list</a>
        </p>
    </div>`;

    try {
        // Send to Admin
        await transporter.sendMail({
            from: `"Solace Andaman" <${process.env.SMTP_USER}>`,
            to: adminEmail,
            subject: 'New Newsletter Subscriber: ' + email,
            html: adminHtml,
        });

        // Send to User
        await transporter.sendMail({
            from: `"Solace Andaman" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'Welcome to the Andaman Journal Brief!',
            html: userHtml,
        });
        return true;
    } catch (err) {
        console.error('Error sending newsletter email:', err);
        return false;
    }
}

async function sendBlogBroadcast(blog, subscribers) {
    if (!subscribers || subscribers.length === 0) return;

    const blogUrl = `https://solaceandaman.com/blog/${blog.slug}`;
    const subject = `New on Andaman Journal: ${blog.title}`;

    const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #334155; line-height: 1.6; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; rounded: 20px;">
        <img src="${blog.imageUrl}" alt="${blog.title}" style="width: 100%; height: 300px; object-cover: cover; border-radius: 12px; margin-bottom: 20px;">
        <h2 style="color: #0f172a; margin-bottom: 10px;">${blog.title}</h2>
        <p style="color: #64748b; font-size: 14px; margin-bottom: 20px;">By ${blog.author} • 5 min read</p>
        <p style="margin-bottom: 30px;">We've just published a new guide to help you plan your perfect Andaman escape. Check it out now!</p>
        <a href="${blogUrl}" style="background-color: #0284c7; color: white; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 8px; display: inline-block;">Read Full Article</a>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;">
        <p style="font-size: 12px; color: #94a3b8; text-align: center;">
            You are receiving this because you subscribed to The Brief at solaceandaman.com. <br>
            Solace Andaman, Port Blair. <br>
            <a href="UNSUBSCRIBE_LINK_PLACEHOLDER" style="color: #94a3b8; text-decoration: underline;">Unsubscribe</a>
        </p>
    </div>`;

    // Send in small batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < subscribers.length; i += batchSize) {
        const batch = subscribers.slice(i, i + batchSize);
        await Promise.all(batch.map(sub => {
            const unsubscribeUrl = getUnsubscribeUrl(sub.email);
            const personalizedHtml = html.replace('UNSUBSCRIBE_LINK_PLACEHOLDER', unsubscribeUrl);

            return transporter.sendMail({
                from: `"Solace Andaman" <${process.env.SMTP_USER}>`,
                to: sub.email,
                subject: subject,
                html: personalizedHtml,
            }).catch(err => console.error(`Failed to send broadcast to ${sub.email}:`, err));
        }));
    }
}

module.exports = {
    sendBookingConfirmation,
    sendEnquiryNotification,
    sendNewsletterWelcome,
    sendBlogBroadcast
};
