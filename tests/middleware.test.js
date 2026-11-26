const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const chaos = require("../src");

async function withServer(options, callback) {
    const app = express();
    const engine = chaos(options);

    app.use(engine);

    app.get("/", (req, res) => {
        res.json({ success: true });
    });

    app.get("/health", (req, res) => {
        res.json({ status: "Healthy" });
    });

    const server = app.listen(0, "127.0.0.1");

    try {
        await new Promise((resolve, reject) => {
            server.once("listening", resolve);
            server.once("error", reject);
        });

        const url =
            `http://127.0.0.1:${server.address().port}`;

        await callback(url, engine);
    } finally {
        await new Promise(resolve => {
            server.close(resolve);
        });
    }
}

test("Normal requests return HTTP 200", async () => {
    await withServer({}, async url => {
        const response = await fetch(url);
        assert.equal(response.status, 200);
    });
});

test("100% failure rate injects HTTP 503", async () => {
    await withServer({
        failureRate: 1,
        statusCodes: [503]
    }, async url => {
        const response = await fetch(url);
        assert.equal(response.status, 503);
    });
});

test("Timeout simulation returns HTTP 504", async () => {
    await withServer({
        timeoutRate: 1,
        timeoutDuration: 50
    }, async url => {
        const response = await fetch(url);
        assert.equal(response.status, 504);
    });
});

test("Excluded routes bypass chaos", async () => {
    await withServer({
        failureRate: 1,
        excludeRoutes: ["/health"]
    }, async url => {
        const response = await fetch(url + "/health");
        assert.equal(response.status, 200);
    });
});

test("Disabled chaos allows requests", async () => {
    await withServer({
        enabled: false,
        failureRate: 1
    }, async url => {
        const response = await fetch(url);
        assert.equal(response.status, 200);
    });
});

test("Rate limiting returns HTTP 429", async () => {
    await withServer({
        rateLimit: 2,
        windowMs: 60000
    }, async url => {
        await fetch(url);
        await fetch(url);

        const response = await fetch(url);
        assert.equal(response.status, 429);
    });
});

test("Dynamic configuration works", async () => {
    await withServer({}, async (url, engine) => {
        engine.updateConfig({
            failureRate: 1,
            statusCodes: [500]
        });

        const response = await fetch(url);
        assert.equal(response.status, 500);
    });
});

test("Request statistics are recorded", async () => {
    await withServer({
        failureRate: 1
    }, async (url, engine) => {
        await fetch(url);

        const stats = engine.getStats();

        assert.equal(stats.total, 1);
        assert.equal(stats.failures, 1);
    });
});

test("Concurrent requests are tracked correctly", async () => {
    await withServer({}, async (url, engine) => {
        const requests = Array.from(
            { length: 10 },
            () => fetch(url)
        );

        const responses = await Promise.all(requests);

        assert.ok(responses.every(r => r.status === 200));
        assert.equal(engine.getStats().total, 10);
    });
});

test("Chaos is disabled in production by default", async () => {
    const previous = process.env.NODE_ENV;

    try {
        process.env.NODE_ENV = "production";

        await withServer({
            failureRate: 1
        }, async url => {
            const response = await fetch(url);
            assert.equal(response.status, 200);
        });
    } finally {
        if (previous === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = previous;
        }
    }
});

test("Chaos works in production only when explicitly allowed", async () => {
    const previous = process.env.NODE_ENV;

    try {
        process.env.NODE_ENV = "production";

        await withServer({
            failureRate: 1,
            allowProduction: true,
            statusCodes: [503]
        }, async url => {
            const response = await fetch(url);
            assert.equal(response.status, 503);
        });
    } finally {
        if (previous === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = previous;
        }
    }
});

test("Enable and disable methods work correctly", async () => {
    await withServer({
        failureRate: 1,
        statusCodes: [503]
    }, async (url, engine) => {
        engine.disable();

        const first = await fetch(url);
        assert.equal(first.status, 200);

        engine.enable();

        const second = await fetch(url);
        assert.equal(second.status, 503);
    });
});

test("Invalid configuration update preserves previous settings", () => {
    const engine = chaos({ failureRate: 0.2 });

    assert.throws(() => {
        engine.updateConfig({ failureRate: 2 });
    });

    assert.equal(engine.getConfig().failureRate, 0.2);
});