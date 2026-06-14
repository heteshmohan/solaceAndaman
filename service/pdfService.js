// services/pdfService.js
const PDFDocument = require('pdfkit');

// Helper to format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
};

// Helper to format dates consistently
const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
};

exports.generateInvoicePDF = (booking, dataStream) => {
    // Initialize document with standard professional margins
    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    // Pipe the PDF directly to the Express response object
    doc.pipe(dataStream);

    generateHeader(doc);
    generateCustomerInformation(doc, booking);
    generateInvoiceTable(doc, booking);
    generateFooter(doc);

    // Finalize the PDF and end the stream
    doc.end();
};

function generateHeader(doc) {
    doc.fillColor('#0d9488')
        .fontSize(20)
        .text('Solace Andaman', 50, 57)
        .fillColor('#64748b')
        .fontSize(10)
        .text('Dairy Farm, Near Primary Health Centre', 50, 80)
        .text('Sri Vijaya Puram, South Andaman', 50, 95)
        .text('Phone: +91 86675 52304', 50, 110)
        .moveDown();
}

function generateCustomerInformation(doc, booking) {
    doc.fillColor('#334155').fontSize(20).text('INVOICE', 50, 160);
    generateHr(doc, 185);

    const customerInformationTop = 200;

    // Left Column: Invoice Details
    doc.fontSize(10)
        .font('Helvetica-Bold').text('Invoice Number:', 50, customerInformationTop)
        .font('Helvetica').text(booking.id.toString().slice(-8).toUpperCase(), 150, customerInformationTop)
        .font('Helvetica-Bold').text('Invoice Date:', 50, customerInformationTop + 15)
        .font('Helvetica').text(formatDate(booking.createdAt), 150, customerInformationTop + 15)
        .font('Helvetica-Bold').text('Booking Status:', 50, customerInformationTop + 30)
        .font('Helvetica').text((booking.status || 'Confirmed').toUpperCase(), 150, customerInformationTop + 30);

    // Right Column: Customer Details (Bill To)
    doc.font('Helvetica-Bold').text('Bill To:', 300, customerInformationTop)
        .font('Helvetica').text(booking.customerName || 'Valued Customer', 300, customerInformationTop + 15)
        .text(booking.email || 'N/A', 300, customerInformationTop + 30)
        .text(booking.phone || 'N/A', 300, customerInformationTop + 45);

    generateHr(doc, 267);
}

function generateInvoiceTable(doc, booking) {
    let i;
    const invoiceTableTop = 330;

    // Table Header
    doc.font('Helvetica-Bold');
    generateTableRow(
        doc,
        invoiceTableTop,
        'Description',
        'Travel Date',
        'Travelers',
        'Total Amount'
    );
    generateHr(doc, invoiceTableTop + 20);
    doc.font('Helvetica');

    // Table Row (Item details)
    const position = invoiceTableTop + 30;
    generateTableRow(
        doc,
        position,
        booking.packageName || 'Andaman Tour Package',
        formatDate(booking.travelDate || new Date()),
        (booking.travelers || 1).toString(),
        formatCurrency(booking.totalPrice || 0)
    );

    generateHr(doc, position + 20);

    // Totals Section (Right Aligned)
    const subtotalPosition = position + 40;
    doc.font('Helvetica-Bold');
    doc.text('Grand Total:', 350, subtotalPosition, { width: 90, align: 'right' });
    doc.fillColor('#0d9488') // Accent color for the final total
        .text(formatCurrency(booking.totalPrice), 450, subtotalPosition, { align: 'right' });
    doc.fillColor('#334155'); // Reset color
}

function generateFooter(doc) {
    doc.fontSize(10)
        .fillColor('#64748b')
        .text(
            'Thank you for choosing Solace Andaman. We look forward to hosting you!',
            50,
            700,
            { align: 'center', width: 500 }
        );
}

// Utility function to draw table rows
function generateTableRow(doc, y, item, travelDate, travelers, lineTotal) {
    doc.fontSize(10)
        .text(item, 50, y, { width: 200 }) // Description column is wider
        .text(travelDate, 250, y)
        .text(travelers, 350, y, { width: 90, align: 'center' })
        .text(lineTotal, 450, y, { align: 'right' }); // Amounts should always be right-aligned
}

// Utility function to draw horizontal divider lines
function generateHr(doc, y) {
    doc.strokeColor('#cbd5e1')
        .lineWidth(1)
        .moveTo(50, y)
        .lineTo(550, y)
        .stroke();
}