const chaos = require("./middleware");
const presets = require("./presets");

chaos.preset = function (name) {
    if (!Object.hasOwn(presets, name)) {
        throw new Error("Unknown preset: " + name);
    }

    return chaos(presets[name]);
};

chaos.presets = Object.keys(presets);

module.exports = chaos;