const BaseModel = require('./BaseModel');

class Blog extends BaseModel {
    constructor(data) {
        super('blogs', data);
    }

    static find(query) {
        return BaseModel.find('blogs', query, Blog);
    }

    static findOne(query) {
        return BaseModel.findOne('blogs', query, Blog);
    }

    static findById(id) {
        return BaseModel.findById('blogs', id, Blog);
    }

    static findByIdAndUpdate(id, data) {
        return BaseModel.findByIdAndUpdate('blogs', id, data, Blog);
    }

    static findByIdAndDelete(id) {
        return BaseModel.findByIdAndDelete('blogs', id);
    }

    static deleteMany(query) {
        return BaseModel.deleteMany('blogs', query);
    }

    static create(data) {
        return new Blog(data).save();
    }
}

module.exports = Blog;
