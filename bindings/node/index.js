const root = require("path").join(__dirname, "..", "..");

module.exports = require("node-gyp-build")(root);

try {
  module.exports.nodeTypeInfo = require("../../src/node-types.json");
  module.exports.selagraphModel.nodeTypeInfo = require("../../selagraph-model/src/node-types.json");
} catch (_) {}
