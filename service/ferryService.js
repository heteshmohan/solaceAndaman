/**
 * ferryService.js
 * 
 * DATA SOURCE: Winter Season 2024-25 Standard Timings
 * Operators: Makruzz (Catamaran), Nautika (High Speed), Green Ocean (Open Deck/Fast)
 */

const OPERATORS = {
    MAKRUZZ: {
        name: 'Makruzz',
        logo: 'https://www.makruzz.com/assets/images/logo.png', // Fallback to text if broken
        class: 'High-Speed Catamaran'
    },
    NAUTIKA: {
        name: 'Nautika',
        logo: 'https://gonautika.com/assets/images/logo.png',
        class: 'Luxury High-Speed'
    },
    GREEN_OCEAN: {
        name: 'Green Ocean',
        logo: '',
        class: 'Multi-Deck Cruise'
    }
};

const FERRY_SCHEDULES = [
    // PORT BLAIR TO HAVELOCK
    { id: 1, route: 'PB-HAV', from: 'Port Blair', to: 'Havelock', operator: 'Makruzz', ship: 'Makruzz Gold', dept: '08:00', arr: '09:30' },
    { id: 2, route: 'PB-HAV', from: 'Port Blair', to: 'Havelock', operator: 'Nautika', ship: 'Nautika', dept: '07:30', arr: '09:00' },
    { id: 3, route: 'PB-HAV', from: 'Port Blair', to: 'Havelock', operator: 'Makruzz', ship: 'Makruzz Pearl', dept: '11:00', arr: '12:30' },
    { id: 4, route: 'PB-HAV', from: 'Port Blair', to: 'Havelock', operator: 'Green Ocean', ship: 'Green Ocean 2', dept: '13:00', arr: '15:00' },
    { id: 5, route: 'PB-HAV', from: 'Port Blair', to: 'Havelock', operator: 'Makruzz', ship: 'Makruzz', dept: '14:00', arr: '15:30' },
    { id: 6, route: 'PB-HAV', from: 'Port Blair', to: 'Havelock', operator: 'Nautika', ship: 'Nautika Lite', dept: '12:15', arr: '13:45' },

    // HAVELOCK TO NEIL ISLAND
    { id: 7, route: 'HAV-NEI', from: 'Havelock', to: 'Neil Island', operator: 'Nautika', ship: 'Nautika', dept: '09:30', arr: '10:30' },
    { id: 8, route: 'HAV-NEI', from: 'Havelock', to: 'Neil Island', operator: 'Makruzz', ship: 'Makruzz Gold', dept: '10:00', arr: '11:00' },
    { id: 9, route: 'HAV-NEI', from: 'Havelock', to: 'Neil Island', operator: 'Makruzz', ship: 'Makruzz Pearl', dept: '12:45', arr: '13:45' },
    { id: 10, route: 'HAV-NEI', from: 'Havelock', to: 'Neil Island', operator: 'Nautika', ship: 'Nautika Lite', dept: '14:15', arr: '15:15' },

    // NEIL ISLAND TO PORT BLAIR
    { id: 11, route: 'NEI-PB', from: 'Neil Island', to: 'Port Blair', operator: 'Nautika', ship: 'Nautika', dept: '11:00', arr: '12:30' },
    { id: 12, route: 'NEI-PB', from: 'Neil Island', to: 'Port Blair', operator: 'Makruzz', ship: 'Makruzz Gold', dept: '11:30', arr: '13:00' },
    { id: 13, route: 'NEI-PB', from: 'Neil Island', to: 'Port Blair', operator: 'Makruzz', ship: 'Makruzz Pearl', dept: '14:15', arr: '15:45' },
    { id: 14, route: 'NEI-PB', from: 'Neil Island', to: 'Port Blair', operator: 'Nautika', ship: 'Nautika Lite', dept: '16:00', arr: '17:30' },
    { id: 15, route: 'NEI-PB', from: 'Neil Island', to: 'Port Blair', operator: 'Makruzz', ship: 'Makruzz', dept: '16:30', arr: '18:00' },

    // HAVELOCK TO PORT BLAIR
    { id: 16, route: 'HAV-PB', from: 'Havelock', to: 'Port Blair', operator: 'Makruzz', ship: 'Makruzz', dept: '10:45', arr: '12:15' },
    { id: 17, route: 'HAV-PB', from: 'Havelock', to: 'Port Blair', operator: 'Makruzz', ship: 'Makruzz Gold', dept: '13:45', arr: '15:15' },
    { id: 18, route: 'HAV-PB', from: 'Havelock', to: 'Port Blair', operator: 'Makruzz', ship: 'Makruzz Pearl', dept: '16:00', arr: '17:30' },
    { id: 19, route: 'HAV-PB', from: 'Havelock', to: 'Port Blair', operator: 'Nautika', ship: 'Nautika', dept: '15:45', arr: '17:15' },

    // PORT BLAIR TO NEIL ISLAND
    { id: 20, route: 'PB-NEI', from: 'Port Blair', to: 'Neil Island', operator: 'Makruzz', ship: 'Makruzz', dept: '08:15', arr: '09:45' },
    { id: 21, route: 'PB-NEI', from: 'Port Blair', to: 'Neil Island', operator: 'Nautika', ship: 'Nautika Lite', dept: '11:15', arr: '12:45' },
];

/**
 * Calculates deterministic status for a ferry based on current time
 */
function getFerryStatus(deptTimeStr, arrTimeStr) {
    const now = new Date();
    const [dHH, dMM] = deptTimeStr.split(':').map(Number);
    const [aHH, aMM] = arrTimeStr.split(':').map(Number);

    const deptDate = new Date();
    deptDate.setHours(dHH, dMM, 0, 0);

    const arrDate = new Date();
    arrDate.setHours(aHH, aMM, 0, 0);

    const diffInMinutes = (deptDate - now) / (1000 * 60);

    if (now > arrDate) {
        return { label: 'Arrived', color: 'text-slate-500 bg-slate-100 border-slate-200' };
    }

    if (now >= deptDate && now <= arrDate) {
        return { label: 'In Transit 🚢', color: 'text-blue-700 bg-blue-100 border-blue-200' };
    }

    if (diffInMinutes <= 45 && diffInMinutes > 0) {
        return { label: 'Boarding Open', color: 'text-emerald-700 bg-emerald-100 border-emerald-200' };
    }

    if (diffInMinutes <= 90 && diffInMinutes > 45) {
        return { label: 'Reporting Open', color: 'text-indigo-700 bg-indigo-100 border-indigo-200' };
    }

    return { label: 'Scheduled', color: 'text-slate-600 bg-slate-50 border-slate-200' };
}

exports.getFerryData = () => {
    return FERRY_SCHEDULES.map(f => ({
        ...f,
        status: getFerryStatus(f.dept, f.arr)
    }));
};
