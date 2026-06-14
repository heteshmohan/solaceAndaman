const { getWeeklySchedule } = require('./service/flightService');
try {
    const schedule = getWeeklySchedule();
    console.log('Schedule structure:', Object.keys(schedule));
    console.log('Arrivals count:', schedule.arrivals.length);
    console.log('Departures count:', schedule.departures.length);
} catch (err) {
    console.error('Error running service:', err);
}
