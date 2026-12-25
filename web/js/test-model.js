// Uji: hasil inferensi JavaScript harus sama dengan probabilitas Keras (model/verify.json).
const PhishNet = require('./model.js');
const net = new PhishNet(require('../model/model.json'));
const v = require('../model/verify.json');
let max = 0;
for (const s of v) max = Math.max(max, Math.abs(net.forward(s.values) - s.p));
console.log(`${v.length} sampel, selisih maksimum JS vs Keras = ${max.toExponential(2)}`);
process.exit(max < 1e-4 ? 0 : 1);
