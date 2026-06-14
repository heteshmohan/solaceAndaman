const BaseModel = require('./BaseModel');

class CalculatorConfig extends BaseModel {
    constructor(data) {
        super('calculatorConfigs', data);
    }

    static findOne(query) {
        return BaseModel.findOne('calculatorConfigs', query, CalculatorConfig);
    }

    static findByIdAndUpdate(id, data) {
        return BaseModel.findByIdAndUpdate('calculatorConfigs', id, data, CalculatorConfig);
    }

    static findOneAndUpdate(query, data) {
        return BaseModel.findOneAndUpdate('calculatorConfigs', query, data, CalculatorConfig);
    }

    static create(data) {
        return new CalculatorConfig(data).save();
    }
}

module.exports = CalculatorConfig;
