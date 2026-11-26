const presets = {
    mild: {
        delay: 200,
        failureRate: 0.05
    },
    moderate: {
        delay: 1000,
        failureRate: 0.2
    },
    extreme: {
        delay: 3000,
        failureRate: 0.5,
        timeoutRate: 0.3
    },
    "slow-network": {
        delay: 4000
    },
    "unstable-api": {
        delay: 500,
        failureRate: 0.4
    },
    "maintenance-mode": {
        failureRate: 1,
        statusCodes: [503]
    }
};

module.exports = presets;