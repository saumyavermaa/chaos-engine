const test = require("node:test");
const assert = require("node:assert/strict");
const chaos = require("../src");
const createStats = require("../src/monitoring/stats");
const createRandom = require("../src/utils/random");

test("Statistics calculate correct averages", () => {
    const stats = createStats();

    stats.record("success", 100);
    stats.record("failures", 300);

    const result = stats.getStats();

    assert.equal(result.total, 2);
    assert.equal(result.averageLatency, 200);
    assert.equal(result.failurePercentage, 50);
});

test("Statistics reset correctly", () => {
    const stats = createStats();

    stats.record("success", 100);
    stats.reset();

    assert.equal(stats.getStats().total, 0);
});

test("JSON report export works", () => {
    const engine = chaos();
    const report = JSON.parse(engine.exportReport("json"));

    assert.equal(report.total, 0);
});

test("CSV report export works", () => {
    const engine = chaos();
    const report = engine.exportReport("csv");

    assert.ok(report.includes("total"));
    assert.ok(report.includes("failures"));
});

test("Invalid report format is rejected", () => {
    const engine = chaos();

    assert.throws(() => {
        engine.exportReport("invalid");
    });
});

test("Middleware instances remain independent", () => {
    const first = chaos({ failureRate: 0.2 });
    const second = chaos({ failureRate: 0.5 });

    first.updateConfig({ failureRate: 1 });

    assert.equal(first.getConfig().failureRate, 1);
    assert.equal(second.getConfig().failureRate, 0.5);
});

test("Seeded randomness is reproducible", () => {
    const first = createRandom(42);
    const second = createRandom(42);

    for (let i = 0; i < 10; i++) {
        assert.equal(first(), second());
    }
});