const test = require("node:test");
const assert = require("node:assert/strict");
const { validateConfig } = require("../src/config");

test("Default configuration works", () => {
    const config = validateConfig();

    assert.equal(config.enabled, true);
    assert.equal(config.failureRate, 0);
});

test("Rejects invalid failure probability", () => {
    assert.throws(() => {
        validateConfig({ failureRate: 1.5 });
    });
});

test("Rejects negative delay", () => {
    assert.throws(() => {
        validateConfig({ delay: -100 });
    });
});

test("Rejects combined probability above 100%", () => {
    assert.throws(() => {
        validateConfig({
            failureRate: 0.8,
            timeoutRate: 0.5
        });
    });
});

test("Accepts randomized delay", () => {
    const config = validateConfig({
        delay: { min: 100, max: 500 }
    });

    assert.equal(config.delay.min, 100);
    assert.equal(config.delay.max, 500);
});

test("Rejects invalid delay range", () => {
    assert.throws(() => {
        validateConfig({
            delay: { min: 500, max: 100 }
        });
    });
});

test("Rejects invalid HTTP status codes", () => {
    assert.throws(() => {
        validateConfig({ statusCodes: [200] });
    });
});

test("Rejects negative rate limit", () => {
    assert.throws(() => {
        validateConfig({ rateLimit: -5 });
    });
});