const express = require("express");
const chaos = require("../src");

const app = express();

const engine = chaos({
    delay: {
        min: 500,
        max: 2000
    },
    failureRate: 0.3,
    timeoutRate: 0.1,
    excludeRoutes: ["/health", "/stats", "/report"],
    seed: 42
});

app.use(engine);

engine.events.on("request", data => {
    console.log(data);
});

app.get("/", (req, res) => {
    res.json({
        message: "Server is working successfully!"
    });
});

app.get("/health", (req, res) => {
    res.json({ status: "Healthy" });
});

app.get("/stats", (req, res) => {
    res.json(engine.getStats());
});

app.get("/report", (req, res) => {
    res.type("text/plain").send(
        engine.exportReport("csv")
    );
});

app.listen(3000, "127.0.0.1", () => {
    console.log("Chaos Engine running!");
    console.log("http://localhost:3000");
});