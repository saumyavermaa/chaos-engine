function createRateLimiter() {
    let count = 0;
    let start = Date.now();

    function check(limit, windowMs) {
        if (Date.now() - start >= windowMs) {
            count = 0;
            start = Date.now();
        }

        count++;

        return count > limit;
    }

    function reset() {
        count = 0;
        start = Date.now();
    }

    return { check, reset };
}

module.exports = createRateLimiter;