function createStats() {
    let stats;

    function reset() {
        stats = {
            total: 0,
            success: 0,
            failures: 0,
            timeouts: 0,
            rateLimited: 0,
            aborted: 0,
            totalLatency: 0
        };
    }

    reset();

    function record(type, latency = 0) {
        stats.total++;
        stats[type]++;
        stats.totalLatency += latency;
    }

    function getStats() {
        return {
            ...stats,
            averageLatency: stats.total
                ? Math.round(stats.totalLatency / stats.total)
                : 0,
            failurePercentage: stats.total
                ? Number(
                    ((stats.failures + stats.timeouts +
                      stats.rateLimited) / stats.total * 100).toFixed(2)
                )
                : 0
        };
    }

    return { record, getStats, reset };
}

module.exports = createStats;