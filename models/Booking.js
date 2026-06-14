const BaseModel = require('./BaseModel');

class Booking extends BaseModel {
    constructor(data) {
        super('bookings', data);
    }

    static find(query) {
        return BaseModel.find('bookings', query, Booking);
    }

    static findById(id) {
        return BaseModel.findById('bookings', id, Booking);
    }

    static findByIdAndUpdate(id, data) {
        return BaseModel.findByIdAndUpdate('bookings', id, data, Booking);
    }

    static findByIdAndDelete(id) {
        return BaseModel.findByIdAndDelete('bookings', id);
    }

    static create(data) {
        return new Booking(data).save();
    }
}

module.exports = Booking;
