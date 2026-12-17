// Loads the site content from frontend/js/data.js so the backend and
// frontend always use the same services and fees.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const file = path.join(__dirname, '..', '..', 'frontend', 'js', 'data.js');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(file, 'utf8').replace(/\bMC\./g, 'window.MC.'), sandbox, { filename: file });
const MC = sandbox.window.MC;

const services = MC.S.map(([cat, name, description, scope, fee], i) => ({
  id: i,
  category: MC.cats[cat],
  name,
  description,
  scope,
  feeUSD: fee,
  whoFor: MC.M[i],
  included: MC.INC[i],
}));

const fields = MC.A.map(([name, disciplines, indexes]) => ({ name, disciplines, indexes }));

module.exports = { services, fields };
