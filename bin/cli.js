#!/usr/bin/env node

const chaos = require("../src");
const startDashboard = require("../dashboard/server");
const { version } = require("../package.json");

const command = process.argv[2];

function showHelp() {
    console.log(`
╔════════════════════════════════════════╗
           ⚡ CHAOS ENGINE
     Break it before production does.
╚════════════════════════════════════════╝

Usage:
  chaos-engine <command>

Commands:
  dashboard     Launch the live dashboard
  demo          Start the demonstration server
  presets       List available chaos presets
  --version     Display package version
  --help        Display help information

Examples:
  chaos-engine dashboard
  chaos-engine dashboard 4000
  chaos-engine presets
`);
}

switch (command) {
    case "dashboard": {
        const port = Number(process.argv[3] || 3001);

        if (!Number.isInteger(port) ||
            port < 1 || port > 65535) {
            console.error("Invalid port number");
            process.exitCode = 1;
            break;
        }

        const server = startDashboard(port);

        server.on("error", error => {
            console.error("Dashboard error:", error.message);
            process.exitCode = 1;
        });

        break;
    }

    case "demo":
        require("../examples/basic");
        break;

    case "presets":
        console.log("\nAvailable Chaos Presets:\n");

        chaos.presets.forEach((preset, index) => {
            console.log(`${index + 1}. ${preset}`);
        });

        break;

    case "--version":
    case "-v":
        console.log(`Chaos Engine v${version}`);
        break;

    case "--help":
    case "-h":
    case undefined:
        showHelp();
        break;

    default:
        console.error(`Unknown command: ${command}`);
        showHelp();
        process.exitCode = 1;
}