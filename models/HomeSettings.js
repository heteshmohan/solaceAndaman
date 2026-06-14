const BaseModel = require('./BaseModel');

class HomeSettings extends BaseModel {
    constructor(data) {
        super('homeSettings', data);
    }

    static findOne(query) {
        return BaseModel.findOne('homeSettings', query, HomeSettings);
    }

    static create(data) {
        return new HomeSettings(data).save();
    }

    static findOneAndUpdate(query, data) {
        return BaseModel.findOneAndUpdate('homeSettings', query, data, HomeSettings);
    }

    static async getSettings() {
        let settings = await this.findOne({ isSingleton: true });
        if (!settings) {
            // Default settings if none exist
            settings = await this.create({
                isSingleton: true,
                heroImages: ['/images/hero_andaman.png'],
                heroTagline: 'Dive into Serenity',
                heroTitlePart1: 'Escape to Paradise with',
                heroTitlePart2: 'Solace',
                heroTitlePart3: 'Andaman',
                heroSubtitle: 'Experience unbridled luxury, pristine beaches, and unforgettable adventures across the emerald islands of India.',
                updatedAt: new Date().toISOString()
            });
        }
        return settings;
    }
}

module.exports = HomeSettings;
