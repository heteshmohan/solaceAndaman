const BaseModel = require('./BaseModel');

class Package extends BaseModel {
    constructor(data) {
        super('packages', data);
    }

    static find(query) {
        return BaseModel.find('packages', query, Package);
    }

    static findOne(query) {
        return BaseModel.findOne('packages', query, Package);
    }

    static findById(id) {
        return BaseModel.findById('packages', id, Package);
    }

    static findByIdAndUpdate(id, data) {
        return BaseModel.findByIdAndUpdate('packages', id, data, Package);
    }

    static findByIdAndDelete(id) {
        return BaseModel.findByIdAndDelete('packages', id);
    }

    static deleteMany(query) {
        return BaseModel.deleteMany('packages', query);
    }

    static create(data) {
        return new Package(data).save();
    }
}

module.exports = Package;
