# ⚡ Chaos Engine

> Break it before production does.

[![npm version](https://img.shields.io/npm/v/@saumyavermaa/chaos-engine)](https://www.npmjs.com/package/@saumyavermaa/chaos-engine)
![License](https://img.shields.io/badge/license-MIT-green)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-brightgreen)

Chaos Engine is a fault injection and chaos engineering toolkit for Express.js that helps developers test application resilience by simulating unreliable network and API conditions.

It includes configurable middleware, real-time monitoring, an interactive dashboard, and a command-line interface.

## Features

- HTTP failure injection
- Fixed and randomized network latency
- Timeout simulation
- Request rate limiting
- Configurable HTTP error codes
- Route exclusions
- Seeded randomness
- Six built-in chaos presets
- Real-time Socket.IO dashboard
- Live request monitoring
- JSON and CSV report exports
- Dynamic configuration updates
- Production protection by default
- Command-line interface
- Automated test suite

## Installation

```bash
npm install @saumyavermaa/chaos-engine
```

Requires Node.js 20 or later.

## Quick Start

```javascript
const express = require("express");
const chaos = require("@saumyavermaa/chaos-engine");

const app = express();

app.use(chaos({
    delay: 500,
    failureRate: 0.2,
    timeoutRate: 0.1
}));

app.get("/", (req, res) => {
    res.json({ message: "Hello World" });
});

app.listen(3000);
```

This configuration introduces a 500 ms delay, a 20% probability of injected HTTP failures and a 10% probability of simulated timeouts.

## Configuration Options

| Option | Default | Description |
|---|---|---|
| enabled | true | Enable or disable chaos |
| delay | 0 | Fixed delay or min/max range in milliseconds |
| failureRate | 0 | Failure probability between 0 and 1 |
| timeoutRate | 0 | Timeout probability between 0 and 1 |
| timeoutDuration | 3000 | Additional timeout delay in milliseconds |
| statusCodes | [500, 502, 503] | Injected HTTP error codes |
| excludeRoutes | [] | Exact paths excluded from chaos |
| rateLimit | 0 | Maximum requests per window; 0 disables limiting |
| windowMs | 60000 | Rate limiting window |
| seed | undefined | Seed for reproducible randomness |
| allowProduction | false | Explicitly allow chaos in production |

The combined failure and timeout probabilities must not exceed 1.

## Randomized Latency

```javascript
app.use(chaos({
    delay: {
        min: 100,
        max: 2000
    }
}));
```

## Built-in Presets

```javascript
app.use(chaos.preset("moderate"));
```

| Preset | Delay | Failure Rate | Timeout Rate |
|---|---:|---:|---:|
| mild | 200 ms | 5% | 0% |
| moderate | 1000 ms | 20% | 0% |
| extreme | 3000 ms | 50% | 30% |
| slow-network | 4000 ms | 0% | 0% |
| unstable-api | 500 ms | 40% | 0% |
| maintenance-mode | 0 ms | 100% | 0% |

Maintenance mode returns HTTP 503.

## Runtime Configuration

```javascript
const engine = chaos();

app.use(engine);

engine.updateConfig({
    failureRate: 0.4,
    delay: 1000
});

engine.disable();
engine.enable();

console.log(engine.getConfig());
```

## Monitoring and Statistics

```javascript
const engine = chaos();

app.use(engine);

app.get("/stats", (req, res) => {
    res.json(engine.getStats());
});
```

Available metrics include:

- Total processed requests
- Passed requests
- Injected failures
- Simulated timeouts
- Rate-limited requests
- Aborted requests
- Average middleware latency
- Failure percentage

Passed requests represent requests forwarded to the application, not necessarily successful final HTTP responses.

## Event Monitoring

```javascript
engine.events.on("request", data => {
    console.log(data);
});
```

## Export Reports

```javascript
console.log(engine.exportReport("json"));
console.log(engine.exportReport("csv"));

engine.resetStats();
```

## Interactive Dashboard

Launch the dashboard without creating an Express application:

```bash
npx @saumyavermaa/chaos-engine dashboard
```

Open:

http://localhost:3001

To use a custom port:

```bash
npx @saumyavermaa/chaos-engine dashboard 4000
```

The dashboard provides:

- Live request statistics
- Interactive configuration controls
- Real-time request logs
- Visual outcome distribution
- Built-in chaos presets
- Concurrent request stress testing
- CSV report downloads

The dashboard runs its own demonstration middleware instance and is intended for local development.

## CLI Commands

```bash
npx @saumyavermaa/chaos-engine --help
npx @saumyavermaa/chaos-engine --version
npx @saumyavermaa/chaos-engine presets
npx @saumyavermaa/chaos-engine demo
npx @saumyavermaa/chaos-engine dashboard
```

## Use Cases

- Testing frontend error handling
- Testing API resilience
- Simulating unreliable network conditions
- Testing retry mechanisms
- Testing loading states
- Demonstrating distributed system failures
- Testing application behavior during service outages

## Safety and Limitations

Chaos Engine is designed for development and controlled testing environments.

Chaos injection is disabled by default when NODE_ENV is production, unless allowProduction is explicitly enabled.

Timeout simulation returns a delayed HTTP 504 response rather than terminating the underlying network connection.

The dashboard is intended for localhost use and should not be exposed publicly.

## Development and Testing

From the source repository:

```bash
npm install
npm test
npm run demo
npm run dashboard
```

## Technology Stack

- Node.js
- Express.js
- Socket.IO
- JavaScript
- HTML5
- CSS3
- Node.js Test Runner

## Author

Saumya Verma

## License

MIT
