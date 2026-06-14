const BaseModel = require('./BaseModel');

class Addon extends BaseModel {
    constructor(data) {
        super('addons', data);
    }

    static find(query) {
        return BaseModel.find('addons', query, Addon);
    }

    static findById(id) {
        return BaseModel.findById('addons', id, Addon);
    }

    static findByIdAndUpdate(id, data) {
        return BaseModel.findByIdAndUpdate('addons', id, data, Addon);
    }

    static findByIdAndDelete(id) {
        return BaseModel.findByIdAndDelete('addons', id);
    }

    static countDocuments(query) {
        return BaseModel.countDocuments('addons', query);
    }

    static insertMany(docs) {
        return BaseModel.insertMany('addons', docs);
    }

    static create(data) {
        return new Addon(data).save();
    }
}

module.exports = Addon;
