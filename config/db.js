const connectDB = async () => {
    console.log('Firebase REST API connection ready');
    return {
        url: process.env.FIREBASE_DATABASE_URL || "https://solace-andaman-default-rtdb.asia-southeast1.firebasedatabase.app/",
        secret: process.env.FIREBASE_SECRET || "bIStOFvBDqbKih8fcFCUGSObao7G7YWbQqufQ6on"
    };
};

module.exports = connectDB;
module.exports.config = {
    url: process.env.FIREBASE_DATABASE_URL || "https://solace-andaman-default-rtdb.asia-southeast1.firebasedatabase.app/",
    secret: process.env.FIREBASE_SECRET || "bIStOFvBDqbKih8fcFCUGSObao7G7YWbQqufQ6on"
};
