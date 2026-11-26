const defaultConfig = {
    enabled: true,
    delay: 0,
    failureRate: 0,
    timeoutRate: 0,
    timeoutDuration: 3000,
    statusCodes: [500, 502, 503],
    excludeRoutes: [],
    allowProduction: false,
    rateLimit: 0,
    windowMs: 60000,
    seed: undefined
};

function validateConfig(options = {}) {
    const config = { ...defaultConfig, ...options };

    for (const key of ["failureRate", "timeoutRate"]) {
        if (!Number.isFinite(config[key]) ||
            config[key] < 0 || config[key] > 1) {
            throw new Error(`${key} must be between 0 and 1`);
        }
    }

    if (config.failureRate + config.timeoutRate > 1) {
        throw new Error("Combined probability cannot exceed 1");
    }

    function validDelay(value) {
        return Number.isFinite(value) &&
            value >= 0 && value <= 60000;
    }

    if (typeof config.delay === "number") {
        if (!validDelay(config.delay)) {
            throw new Error("Invalid delay");
        }
    } else if (
        !config.delay ||
        !validDelay(config.delay.min) ||
        !validDelay(config.delay.max) ||
        config.delay.min > config.delay.max
    ) {
        throw new Error("Invalid delay range");
    }

    if (!validDelay(config.timeoutDuration)) {
        throw new Error("Invalid timeout duration");
    }

    if (!Array.isArray(config.statusCodes) ||
        !config.statusCodes.length ||
        !config.statusCodes.every(code =>
            Number.isInteger(code) &&
            code >= 400 && code <= 599
        )) {
        throw new Error("Invalid status codes");
    }

    if (!Array.isArray(config.excludeRoutes) ||
        !config.excludeRoutes.every(route =>
            typeof route === "string"
        )) {
        throw new Error("Invalid excluded routes");
    }

    if (!Number.isInteger(config.rateLimit) ||
        config.rateLimit < 0) {
        throw new Error("Invalid rate limit");
    }

    if (!Number.isSafeInteger(config.windowMs) ||
        config.windowMs <= 0) {
        throw new Error("Invalid rate limit window");
    }

    if (config.seed !== undefined &&
        !Number.isSafeInteger(config.seed)) {
        throw new Error("Seed must be an integer");
    }

    if (typeof config.enabled !== "boolean" ||
        typeof config.allowProduction !== "boolean") {
        throw new Error("Invalid boolean configuration");
    }

    return {
        ...config,
        statusCodes: [...config.statusCodes],
        excludeRoutes: [...config.excludeRoutes],
        delay: typeof config.delay === "object"
            ? { ...config.delay }
            : config.delay
    };
}

module.exports = { validateConfig };