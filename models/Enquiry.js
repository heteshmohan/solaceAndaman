const BaseModel = require('./BaseModel');

class Enquiry extends BaseModel {
    constructor(data) {
        super('enquiries', data);
    }

    static find(query) {
        return BaseModel.find('enquiries', query, Enquiry);
    }

    static findById(id) {
        return BaseModel.findById('enquiries', id, Enquiry);
    }

    static findByIdAndDelete(id) {
        return BaseModel.findByIdAndDelete('enquiries', id);
    }

    static deleteMany(query) {
        return BaseModel.deleteMany('enquiries', query);
    }

    static create(data) {
        return new Enquiry(data).save();
    }
}

module.exports = Enquiry;
