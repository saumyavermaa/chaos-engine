const { validateConfig } = require("./config");
const createStats = require("./monitoring/stats");
const createEvents = require("./events");
const createRandom = require("./utils/random");
const createRateLimiter = require("./engine/rateLimiter");
const generateReport = require("./monitoring/reporter");

function createController(options) {
    let config = validateConfig(options);
    let random = createRandom(config.seed);

    const stats = createStats();
    const events = createEvents();
    const limiter = createRateLimiter();

    function updateConfig(options) {
        const updated = validateConfig({
            ...config,
            ...options
        });

        if (updated.seed !== config.seed) {
            random = createRandom(updated.seed);
        }

        if (updated.rateLimit !== config.rateLimit ||
            updated.windowMs !== config.windowMs) {
            limiter.reset();
        }

        config = updated;
        return getConfig();
    }

    function getConfig() {
        return validateConfig(config);
    }

    return {
        getConfig,
        updateConfig,
        random: () => random(),
        stats,
        events,
        limiter,
        enable: () => updateConfig({ enabled: true }),
        disable: () => updateConfig({ enabled: false }),
        exportReport: format =>
            generateReport(stats.getStats(), format)
    };
}

module.exports = createController;