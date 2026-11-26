const EventEmitter = require("events");

function createEvents() {
    return new EventEmitter();
}

module.exports = createEvents;