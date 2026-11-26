function createRandom(seed) {
    if (seed === undefined) {
        return Math.random;
    }

    let state = seed >>> 0;

    return function () {
        state = (1664525 * state + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

module.exports = createRandom;