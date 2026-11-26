const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
const chaos = require("../src");

function startDashboard(port = 3001) {
    const app = express();
    const server = http.createServer(app);

    const allowedHosts = [
        `localhost:${port}`,
        `127.0.0.1:${port}`
    ];

    const allowedOrigins = allowedHosts.map(
        host => `http://${host}`
    );

    function isAllowed(req) {
        return allowedHosts.includes(req.headers.host) &&
            (!req.headers.origin ||
                allowedOrigins.includes(req.headers.origin));
    }

    const io = new Server(server, {
        allowRequest: (req, callback) => {
            callback(null, isAllowed(req));
        }
    });

    const engine = chaos({
        delay: 1000,
        failureRate: 0.3,
        timeoutRate: 0.1
    });

    app.disable("x-powered-by");

    app.use((req, res, next) => {
        if (!isAllowed(req)) {
            return res.status(403).json({
                error: "Access denied"
            });
        }

        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("X-Frame-Options", "DENY");

        next();
    });

    app.use(express.json({ limit: "10kb" }));

    app.use(express.static(
        path.join(__dirname, "public")
    ));

    app.get("/api/stats", (req, res) => {
        res.json(engine.getStats());
    });

    app.get("/api/config", (req, res) => {
        res.json(engine.getConfig());
    });

    app.get("/api/presets", (req, res) => {
        const presets = {};

        chaos.presets.forEach(name => {
            presets[name] = chaos.preset(name).getConfig();
        });

        res.json(presets);
    });

    app.post("/api/config", (req, res) => {
        try {
            if (!req.is("application/json")) {
                return res.status(415).json({
                    error: "JSON content required"
                });
            }

            const allowed = [
                "enabled",
                "delay",
                "failureRate",
                "timeoutRate",
                "statusCodes"
            ];

            const updates = {};

            for (const key of allowed) {
                if (Object.hasOwn(req.body, key)) {
                    updates[key] = req.body[key];
                }
            }

            const config = engine.updateConfig(updates);

            io.emit("config", config);
            res.json(config);

        } catch (error) {
            res.status(400).json({
                error: error.message
            });
        }
    });

    app.post("/api/reset", (req, res) => {
        if (!req.is("application/json")) {
            return res.status(415).json({
                error: "JSON content required"
            });
        }

        engine.resetStats();

        io.emit("stats", engine.getStats());
        io.emit("reset");

        res.json({
            message: "Statistics reset"
        });
    });

    app.get("/api/report", (req, res) => {
        res.attachment("chaos-report.csv");
        res.type("text/csv");
        res.send(engine.exportReport("csv"));
    });

    app.get("/test/:endpoint", engine, (req, res) => {
        res.json({
            success: true,
            endpoint: req.params.endpoint,
            message: "Request completed successfully"
        });
    });

    engine.events.on("request", data => {
        io.emit("request", data);
        io.emit("stats", engine.getStats());
    });

    io.on("connection", socket => {
        socket.emit("stats", engine.getStats());
        socket.emit("config", engine.getConfig());
    });

    server.listen(port, "127.0.0.1", () => {
        console.log("Chaos Engine Dashboard");
        console.log(`http://localhost:${port}`);
    });

    return server;
}

module.exports = startDashboard;