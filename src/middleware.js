const createController = require("./controller");

function chaos(options = {}) {
    const controller = createController(options);

    function middleware(req, res, next) {
        const config = controller.getConfig();

        if (!config.enabled ||
            (process.env.NODE_ENV === "production" &&
             !config.allowProduction) ||
            config.excludeRoutes.includes(req.path)) {
            return next();
        }

        const start = Date.now();

        let delay = typeof config.delay === "number"
            ? config.delay
            : config.delay.min + Math.floor(
                controller.random() *
                (config.delay.max - config.delay.min + 1)
            );

        const random = controller.random();

        let outcome = "success";
        let status = 200;

        if (config.rateLimit > 0 &&
            controller.limiter.check(
                config.rateLimit,
                config.windowMs
            )) {
            outcome = "rateLimited";
            status = 429;
        } else if (random < config.failureRate) {
            outcome = "failures";

            status = config.statusCodes[
                Math.floor(
                    controller.random() *
                    config.statusCodes.length
                )
            ];
        } else if (
            random < config.failureRate + config.timeoutRate
        ) {
            outcome = "timeouts";
            status = 504;
            delay += config.timeoutDuration;
        }

        let recorded = false;

        function record(type, code) {
            if (recorded) return;

            recorded = true;

            const latency = Date.now() - start;

            controller.stats.record(type, latency);

            controller.events.emit("request", {
                method: req.method,
                path: req.path,
                outcome: type,
                status: code,
                latency,
                timestamp: new Date().toISOString()
            });
        }

        const timer = setTimeout(() => {
            if (res.destroyed || res.writableEnded) {
                record("aborted", null);
                return;
            }

            record(outcome, outcome === "success" ? null : status);

            if (outcome === "success") {
                return next();
            }

            const messages = {
                failures: "Simulated API failure",
                timeouts: "Simulated request timeout",
                rateLimited: "Simulated rate limit exceeded"
            };

            res.status(status).json({
                error: messages[outcome],
                source: "Chaos Engine"
            });
        }, delay);

        res.once("close", () => {
            clearTimeout(timer);

            if (!recorded) {
                record("aborted", null);
            }
        });
    }

    middleware.getStats = controller.stats.getStats;
    middleware.resetStats = controller.stats.reset;
    middleware.getConfig = controller.getConfig;
    middleware.updateConfig = controller.updateConfig;
    middleware.enable = controller.enable;
    middleware.disable = controller.disable;
    middleware.exportReport = controller.exportReport;
    middleware.events = controller.events;

    return middleware;
}

module.exports = chaos;