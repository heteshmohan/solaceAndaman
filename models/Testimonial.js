const BaseModel = require('./BaseModel');

class Testimonial extends BaseModel {
    constructor(data) {
        super('testimonials', data);
    }

    static find(query) {
        return BaseModel.find('testimonials', query, Testimonial);
    }

    static findById(id) {
        return BaseModel.findById('testimonials', id, Testimonial);
    }

    static findByIdAndUpdate(id, data) {
        return BaseModel.findByIdAndUpdate('testimonials', id, data, Testimonial);
    }

    static findByIdAndDelete(id) {
        return BaseModel.findByIdAndDelete('testimonials', id);
    }

    static create(data) {
        return new Testimonial(data).save();
    }
}

module.exports = Testimonial;
