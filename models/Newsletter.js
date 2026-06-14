const BaseModel = require('./BaseModel');

class Newsletter extends BaseModel {
    constructor(data) {
        super('newsletter', data);
    }

    static find(query) {
        return BaseModel.find('newsletter', query, Newsletter);
    }

    static findOne(query) {
        return BaseModel.findOne('newsletter', query, Newsletter);
    }

    static findById(id) {
        return BaseModel.findById('newsletter', id, Newsletter);
    }

    static create(data) {
        return new Newsletter(data).save();
    }
}

module.exports = Newsletter;
