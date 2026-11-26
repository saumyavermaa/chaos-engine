const test = require("node:test");
const assert = require("node:assert/strict");
const chaos = require("../src");

test("All presets can be initialized", () => {
    chaos.presets.forEach(name => {
        const engine = chaos.preset(name);

        assert.equal(typeof engine, "function");
    });
});

test("Invalid preset throws an error", () => {
    assert.throws(() => {
        chaos.preset("invalid-preset");
    });
});

test("Maintenance mode has 100% failure rate", () => {
    const engine = chaos.preset("maintenance-mode");

    assert.equal(engine.getConfig().failureRate, 1);
    assert.deepEqual(engine.getConfig().statusCodes, [503]);
});

test("Extreme preset has higher failure probability", () => {
    const mild = chaos.preset("mild");
    const extreme = chaos.preset("extreme");

    assert.ok(
        extreme.getConfig().failureRate >
        mild.getConfig().failureRate
    );
});