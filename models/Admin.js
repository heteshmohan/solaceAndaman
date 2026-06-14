const BaseModel = require('./BaseModel');

class Admin extends BaseModel {
    constructor(data) {
        super('admins', data);
    }

    static find(query) {
        return BaseModel.find('admins', query, Admin);
    }

    static findOne(query) {
        return BaseModel.findOne('admins', query, Admin);
    }

    static findById(id) {
        return BaseModel.findById('admins', id, Admin);
    }

    static create(data) {
        return new Admin(data).save();
    }
}

module.exports = Admin;
