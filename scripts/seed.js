const Package = require('../models/Package');
const Blog = require('../models/Blog');
const Enquiry = require('../models/Enquiry');
const connectDB = require('../config/db');

// --- PROCEDURAL PACKAGE GENERATOR ---
const prefixes = ["The Andaman", "Coral", "Emerald", "Tropical", "Azure", "Pearl", "Hidden", "Sun-Kissed", "Majestic", "Islander", "Oceanic", "Serene", "Mystic", "Golden", "Aqua"];
const suffixes = ["Escape", "Retreat", "Voyage", "Odyssey", "Getaway", "Explorer", "Holidays", "Vibe", "Magic", "Expedition", "Symphony", "Dream", "Bliss", "Paradise"];
const poolTags = ['Honeymoon', 'Family', 'Adventure', 'Couples', 'Luxury', 'Budget', 'Nature', 'Water Sports', 'Relaxation', 'Historical', 'Offbeat'];
const baseDests = ["Port Blair", "Havelock Island", "Neil Island", "Baratang", "Ross Island", "Diglipur", "Rangat"];

const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getMultipleRandom = (arr, num) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, num);
};

const packages = [];

for (let i = 0; i < 30; i++) {
    // Generate Name
    const name = `${getRandom(prefixes)} ${getRandom(suffixes)}`;
    
    // Determine Type & Price Base
    const isPremium = Math.random() > 0.6;
    const type = isPremium ? 'premium' : 'domestic';
    const basePrice = isPremium ? 45000 : 15000;
    
    // Determine Duration & Night Count
    const nights = Math.floor(Math.random() * 5) + 3; // 3 to 7 nights
    const duration = `${nights} Nights / ${nights + 1} Days`;
    
    // Calculate Final Price
    const price = Math.floor((basePrice + (nights * (isPremium ? 6000 : 3000))) / 100) * 100;
    
    // Determine Destinations
    const destCount = nights <= 4 ? 2 : (nights <= 6 ? 3 : 4);
    let dests = ["Port Blair"]; // Port Blair is almost always base
    dests = [...new Set([...dests, ...getMultipleRandom(baseDests, destCount - 1)])];
    
    // Determine Tags
    let selectedTags = getMultipleRandom(poolTags, Math.floor(Math.random() * 3) + 2);
    if (isPremium && !selectedTags.includes('Luxury')) selectedTags.push('Luxury');
    if (!isPremium && !selectedTags.includes('Budget') && Math.random() > 0.5) selectedTags.push('Budget');

    // Generate Itinerary
    const itinerary = [];
    for (let d = 1; d <= (nights + 1); d++) {
        if (d === 1) itinerary.push({ day: `Day 1`, description: `Arrival at Port Blair. Transfer to hotel & Cellular Jail visit.` });
        else if (d === nights + 1) itinerary.push({ day: `Day ${d}`, description: `Check out and departure to Airport. End of trip.` });
        else {
            const dest = getRandom(dests);
            let desc = `Explore ${dest}. `;
            if (selectedTags.includes('Water Sports')) desc += `Enjoy Scuba Diving and Snorkeling.`;
            else if (selectedTags.includes('Relaxation')) desc += `Leisure day at pristine beaches.`;
            else if (dest === 'Havelock Island') desc += `Radhanagar Beach sunset.`;
            else desc += `Local sightseeing and activities.`;
            itinerary.push({ day: `Day ${d}`, description: desc });
        }
    }

    // Standard Inclusions / Exclusions
    const inclusions = [
        `AC hotel stay (${isPremium ? '4★/5★' : '3★/4★'})`,
        "Daily breakfast",
        "Private AC cab transfers",
        "Ferry and Cruise tickets",
        "Entry permits"
    ];
    if (isPremium) inclusions.push("Candlelight dinner");
    
    const exclusions = ["Flights", "Lunch & Dinner", "Personal expenses", "Travel insurance", "Additional water sports"];

    // Push into Array
    packages.push({
        name,
        type,
        destination: dests,
        duration,
        price,
        itinerary,
        inclusions,
        exclusions,
        tags: selectedTags,
        featured: Math.random() > 0.8 || i < 3, // Force first 3 to be featured
        imageUrl: isPremium ? "/images/prem_pkg.png" : "/images/dom_pkg.png"
    });
}

// --- STANDARD BLOGS AND ENQUIRY ---
const sampleBlogs = [
    {
        title: "10 Essential Things to Do When You Reach Andaman",
        slug: "essential-things-to-do-when-you-reach-andaman",
        author: "Solace Experts",
        imageUrl: "/images/hero_bg.png",
        featured: true,
        isPublished: true,
        content: `
            <p>The Andaman Islands are a dreamy escape, packed with stunning beaches, historic ruins, and vibrant marine life. If you've just landed in Port Blair, here is exactly how you should spend your time to get the most out of your tropical getaway!</p>
            <h2>1. Witness the Magic of Radhanagar Beach</h2>
            <p>Crowned as one of Asia's most beautiful beaches, Radhanagar Beach on Havelock Island boasts powdery white sands and crystal-clear turquoise waters. The sunsets here are nothing short of magical, making it a perfect spot for unwinding.</p>
        `
    },
    {
        title: "The Ultimate Guide to Scuba Diving in Havelock",
        slug: "ultimate-guide-scuba-diving-havelock",
        author: "Marine Team",
        imageUrl: "/images/dom_pkg.png",
        featured: true,
        isPublished: true,
        content: `
            <p>Havelock Island stands as the undisputed scuba diving capital of India. Whether you are seeking a preliminary fun dive or a full PADI certification, the clear waters here provide an unmatched underwater canvas.</p>
            <h2>Why Havelock?</h2>
            <p>The reefs are sprawling with life. You can casually dive next to giant groupers, colorful clownfish, and even majestic sea turtles.</p>
        `
    },
    {
        title: "Top 5 Romantic Spots for Honeymooners",
        slug: "top-5-romantic-spots-honeymooners-andaman",
        author: "Solace Planners",
        imageUrl: "/images/prem_pkg.png",
        featured: false,
        isPublished: true,
        content: `
            <p>Planning an intimate getaway? The Andaman Islands offer several secluded beaches and luxurious resorts that cater explicitly to romance. We've compiled the absolute best spots.</p>
            <h2>1. Chidiya Tapu Sunset</h2>
            <p>Get a private cab right before sunset to this beautiful southern point. The view of the sun setting against the driftwood-strewn beach is incredibly romantic.</p>
        `
    }
];

const sampleEnquiry = {
    name: "Rahul Verma",
    email: "rahul.verma@example.com",
    phone: "+91 9988776655",
    message: "Hi, I am looking to book the NRI Retreat package for 4 adults in December. Could you please let me know if December 12th to 20th is available? Also, do we get vegetarian food options?"
};

const seedDB = async () => {
    await connectDB();
    try {
        await Package.deleteMany();
        await Blog.deleteMany();
        await Enquiry.deleteMany();
        console.log('Existing data removed');
        
        await Package.insertMany(packages);
        await Blog.insertMany(sampleBlogs);
        await Enquiry.create(sampleEnquiry);
        
        console.log(`Packages generated: ${packages.length}`);
        console.log('Packages, Sample Blog, and Sample Enquiry inserted successfully');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedDB();
