// Membuat js/model-data.js dari model/model.json dan model/metrics.json (agar index.html bisa dibuka langsung tanpa server).
const fs = require('fs'), path = require('path');
const d = path.join(__dirname, '..');
const model = JSON.parse(fs.readFileSync(path.join(d, 'model/model.json')));
const metrics = JSON.parse(fs.readFileSync(path.join(d, 'model/metrics.json')));
fs.writeFileSync(path.join(__dirname, 'model-data.js'), 'window.PG_DATA=' + JSON.stringify({ model, metrics }) + ';\n');
console.log('js/model-data.js dibuat.');
