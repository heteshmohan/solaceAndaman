/**
 * flightService.js
 * 
 * Provides standard weekly flight timings for Port Blair (IXZ).
 * Source: 2024-25 Winter Schedule
 */

const AIRLINE_LOGOS = {
    '6E': 'https://logo.clearbit.com/goindigo.in',
    'AI': 'https://logo.clearbit.com/airindia.in',
    'SG': 'https://logo.clearbit.com/spicejet.com',
    'IX': 'https://logo.clearbit.com/airindiaexpress.in',
};

const DAY_MAP = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatDays(daysArray) {
    if (daysArray.length === 7) return 'Daily';
    return daysArray.map(d => DAY_MAP[d - 1]).join(', ');
}

const ARRIVALS_SCHEDULE = [
    { airline:'IndiGo', code:'6E', flightNo:'6E 7301', from:'Chennai', fromCode:'MAA', days:[1,2,3,4,5,6,7], arrTime:'07:35' },
    { airline:'IndiGo', code:'6E', flightNo:'6E 7303', from:'Chennai', fromCode:'MAA', days:[1,2,3,4,5,6,7], arrTime:'13:05' },
    { airline:'IndiGo', code:'6E', flightNo:'6E 7311', from:'Kolkata', fromCode:'CCU', days:[1,2,3,4,5,6,7], arrTime:'11:10' },
    { airline:'IndiGo', code:'6E', flightNo:'6E 7321', from:'Bengaluru', fromCode:'BLR', days:[1,3,5,7], arrTime:'11:50' },
    { airline:'IndiGo', code:'6E', flightNo:'6E 6091', from:'Delhi', fromCode:'DEL', days:[2,4,6], arrTime:'09:40' },
    { airline:'Air India', code:'AI', flightNo:'AI 941', from:'Chennai', fromCode:'MAA', days:[1,2,3,4,5,6,7], arrTime:'08:35' },
    { airline:'Air India', code:'AI', flightNo:'AI 945', from:'Kolkata', fromCode:'CCU', days:[1,3,5,7], arrTime:'11:55' },
    { airline:'Air India', code:'AI', flightNo:'AI 947', from:'Delhi', fromCode:'DEL', days:[2,4,6], arrTime:'10:25' },
    { airline:'SpiceJet', code:'SG', flightNo:'SG 161', from:'Chennai', fromCode:'MAA', days:[1,2,3,4,5,6,7], arrTime:'11:30' },
    { airline:'SpiceJet', code:'SG', flightNo:'SG 241', from:'Kolkata', fromCode:'CCU', days:[2,4,6,7], arrTime:'10:05' },
    { airline:'SpiceJet', code:'SG', flightNo:'SG 261', from:'Bengaluru', fromCode:'BLR', days:[1,3,5], arrTime:'13:00' },
    { airline:'Air India Express', code:'IX', flightNo:'IX 481', from:'Chennai', fromCode:'MAA', days:[1,2,4,5,7], arrTime:'16:05' },
];

const DEPARTURES_SCHEDULE = [
    { airline:'IndiGo', code:'6E', flightNo:'6E 7302', to:'Chennai', toCode:'MAA', days:[1,2,3,4,5,6,7], deptTime:'08:15' },
    { airline:'IndiGo', code:'6E', flightNo:'6E 7304', to:'Chennai', toCode:'MAA', days:[1,2,3,4,5,6,7], deptTime:'13:45' },
    { airline:'IndiGo', code:'6E', flightNo:'6E 7312', to:'Kolkata', toCode:'CCU', days:[1,2,3,4,5,6,7], deptTime:'11:55' },
    { airline:'IndiGo', code:'6E', flightNo:'6E 7322', to:'Bengaluru', toCode:'BLR', days:[1,3,5,7], deptTime:'12:35' },
    { airline:'IndiGo', code:'6E', flightNo:'6E 6092', to:'Delhi', toCode:'DEL', days:[2,4,6], deptTime:'10:20' },
    { airline:'Air India', code:'AI', flightNo:'AI 942', to:'Chennai', toCode:'MAA', days:[1,2,3,4,5,6,7], deptTime:'09:15' },
    { airline:'Air India', code:'AI', flightNo:'AI 946', to:'Kolkata', toCode:'CCU', days:[1,3,5,7], deptTime:'12:35' },
    { airline:'Air India', code:'AI', flightNo:'AI 948', to:'Delhi', toCode:'DEL', days:[2,4,6], deptTime:'11:05' },
    { airline:'SpiceJet', code:'SG', flightNo:'SG 162', to:'Chennai', toCode:'MAA', days:[1,2,3,4,5,6,7], deptTime:'12:10' },
    { airline:'SpiceJet', code:'SG', flightNo:'SG 242', to:'Kolkata', toCode:'CCU', days:[2,4,6,7], deptTime:'10:50' },
    { airline:'SpiceJet', code:'SG', flightNo:'SG 262', to:'Bengaluru', toCode:'BLR', days:[1,3,5], deptTime:'13:45' },
    { airline:'Air India Express', code:'IX', flightNo:'IX 482', to:'Chennai', toCode:'MAA', days:[1,2,4,5,7], deptTime:'16:45' },
];

exports.getWeeklySchedule = () => {
    return {
        arrivals: ARRIVALS_SCHEDULE.map(f => ({
            ...f,
            logo: AIRLINE_LOGOS[f.code],
            frequency: formatDays(f.days)
        })).sort((a, b) => a.arrTime.localeCompare(b.arrTime)),
        departures: DEPARTURES_SCHEDULE.map(f => ({
            ...f,
            logo: AIRLINE_LOGOS[f.code],
            frequency: formatDays(f.days)
        })).sort((a, b) => a.deptTime.localeCompare(b.deptTime))
    };
};
