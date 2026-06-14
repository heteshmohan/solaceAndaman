const axios = require('axios');
const { config } = require('../config/db');

class BaseModel {
    constructor(collection, data = {}) {
        this.collection = collection;
        this.baseUrl = config.url.endsWith('/') ? config.url : config.url + '/';
        this.secret = config.secret;
        Object.assign(this, data);
    }

    async save() {
        const { collection, baseUrl, secret, id, ...data } = this;
        const payload = {
            ...data,
            updatedAt: new Date().toISOString()
        };

        if (id) {
            await axios.patch(`${this.baseUrl}${this.collection}/${id}.json?auth=${this.secret}`, payload);
            return this;
        } else {
            payload.createdAt = payload.updatedAt;
            const response = await axios.post(`${this.baseUrl}${this.collection}.json?auth=${this.secret}`, payload);
            this.id = response.data.name; // Firebase POST returns { name: "-M..." }
            Object.assign(this, payload);
            return this;
        }
    }

    static _getUrl(collection, id = '') {
        const baseUrl = config.url.endsWith('/') ? config.url : config.url + '/';
        const path = id ? `${collection}/${id}` : collection;
        return `${baseUrl}${path}.json?auth=${config.secret}`;
    }

    static find(collection, query = {}, ModelClass = null) {
        const options = { sort: null, limit: null };
        const execute = async () => {
            const url = this._getUrl(collection);
            const response = await axios.get(url);
            const data = response.data;
            if (!data) return [];
            
            let results = Object.keys(data).map(key => {
                const item = { id: key, ...data[key] };
                return ModelClass ? new ModelClass(item) : item;
            });
            
            if (Object.keys(query).length > 0) {
                results = results.filter(item => {
                    return Object.entries(query).every(([key, value]) => {
                        if (value && typeof value === 'object' && !Array.isArray(value)) {
                            // Handle operators like $gte, $lte, etc.
                            return Object.entries(value).every(([op, opVal]) => {
                                const valToCompare = opVal instanceof Date ? opVal.toISOString() : opVal;
                                switch (op) {
                                    case '$gte': return item[key] >= valToCompare;
                                    case '$lte': return item[key] <= valToCompare;
                                    case '$gt': return item[key] > valToCompare;
                                    case '$lt': return item[key] < valToCompare;
                                    case '$ne': return item[key] !== valToCompare;
                                    default: return item[key] === value;
                                }
                            });
                        }
                        return item[key] === value;
                    });
                });
            }

            if (options.sort) {
                results.sort((a, b) => {
                    for (const [key, dir] of Object.entries(options.sort)) {
                        if (a[key] < b[key]) return dir === -1 ? 1 : -1;
                        if (a[key] > b[key]) return dir === -1 ? -1 : 1;
                    }
                    return 0;
                });
            }

            if (options.limit) {
                results = results.slice(0, options.limit);
            }
            return results;
        };

        const wrapper = {
            sort: (s) => { options.sort = s; return wrapper; },
            limit: (l) => { options.limit = l; return wrapper; },
            then: (resolve, reject) => execute().then(resolve, reject),
            catch: (reject) => execute().catch(reject)
        };
        return wrapper;
    }

    static async findOne(collection, query = {}, ModelClass = null) {
        const results = await this.find(collection, query, ModelClass).limit(1);
        return results.length > 0 ? results[0] : null;
    }

    static async findById(collection, id, ModelClass = null) {
        const url = this._getUrl(collection, id);
        try {
            const response = await axios.get(url);
            const val = response.data;
            if (!val) return null;
            const item = { id, ...val };
            return ModelClass ? new ModelClass(item) : item;
        } catch (e) {
            return null;
        }
    }

    static async findByIdAndUpdate(collection, id, data, ModelClass = null) {
        const url = this._getUrl(collection, id);
        await axios.patch(url, {
            ...data,
            updatedAt: new Date().toISOString()
        });
        return this.findById(collection, id, ModelClass);
    }

    static async findOneAndUpdate(collection, query, data, ModelClass = null) {
        const item = await this.findOne(collection, query);
        if (item) {
            return this.findByIdAndUpdate(collection, item.id, data, ModelClass);
        }
        return null;
    }

    static async findByIdAndDelete(collection, id) {
        const doc = await this.findById(collection, id);
        const url = this._getUrl(collection, id);
        await axios.delete(url);
        return doc;
    }

    static async countDocuments(collection, query = {}) {
        const results = await this.find(collection, query);
        return results.length;
    }

    static async deleteMany(collection, query = {}) {
        if (Object.keys(query).length === 0) {
            const url = this._getUrl(collection);
            await axios.delete(url);
        } else {
            const results = await this.find(collection, query);
            for (const item of results) {
                const url = this._getUrl(collection, item.id);
                await axios.delete(url);
            }
        }
    }

    static async insertMany(collection, docs) {
        const results = [];
        for (const doc of docs) {
            const payload = {
                ...doc,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            const url = this._getUrl(collection);
            const response = await axios.post(url, payload);
            results.push({ id: response.data.name, ...payload });
        }
        return results;
    }
}

module.exports = BaseModel;
