const socket = io();

const get = id => document.getElementById(id);

socket.on("connect", () => {
    get("connection").textContent = "● SYSTEM ONLINE";
    get("connection").style.color = "#4ade80";
});

socket.on("disconnect", () => {
    get("connection").textContent = "● DISCONNECTED";
    get("connection").style.color = "#fb7185";
});

function updateStats(stats) {
    get("total").textContent = stats.total;
    get("success").textContent = stats.success;
    get("failures").textContent = stats.failures;
    get("timeouts").textContent = stats.timeouts;
    get("latency").textContent = stats.averageLatency + " ms";
    get("failurePercentage").textContent =
        stats.failurePercentage + "%";

    get("chartTotal").textContent = stats.total;

    if (stats.total === 0) {
        get("donut").style.background = "#262638";
        return;
    }

    const success = stats.success / stats.total * 100;
    const failure = stats.failures / stats.total * 100;
    const timeout = stats.timeouts / stats.total * 100;

    const a = success;
    const b = a + failure;
    const c = b + timeout;

    get("donut").style.background = `
        conic-gradient(
            #4ade80 0% ${a}%,
            #fb7185 ${a}% ${b}%,
            #facc15 ${b}% ${c}%,
            #55556a ${c}% 100%
        )
    `;
}

socket.on("stats", updateStats);

function updateLabels() {
    get("failureValue").textContent =
        get("failureRate").value + "%";

    get("delayValue").textContent =
        get("delay").value + " ms";

    get("timeoutValue").textContent =
        get("timeoutRate").value + "%";
}

socket.on("config", config => {
    get("enabled").checked = config.enabled;
    get("failureRate").value = config.failureRate * 100;
    get("timeoutRate").value = config.timeoutRate * 100;

    get("delay").value = typeof config.delay === "number"
        ? config.delay
        : config.delay.max;

    updateLabels();
});

["failureRate", "delay", "timeoutRate"].forEach(id => {
    get(id).addEventListener("input", () => {
        get("preset").value = "custom";
        updateLabels();
    });
});

const presets = {
    mild: [5, 200, 0],
    moderate: [20, 1000, 10],
    extreme: [50, 3000, 30],
    slow: [0, 4000, 0],
    maintenance: [100, 0, 0]
};

get("preset").addEventListener("change", event => {
    const preset = presets[event.target.value];

    if (!preset) return;

    get("failureRate").value = preset[0];
    get("delay").value = preset[1];
    get("timeoutRate").value = preset[2];

    updateLabels();
});

async function applyConfig() {
    const config = {
        enabled: get("enabled").checked,
        delay: Number(get("delay").value),
        failureRate: Number(get("failureRate").value) / 100,
        timeoutRate: Number(get("timeoutRate").value) / 100
    };

    if (config.failureRate + config.timeoutRate > 1) {
        get("message").textContent =
            "Combined probability cannot exceed 100%.";
        return;
    }

    try {
        const response = await fetch("/api/config", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(config)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        get("message").textContent =
            "Configuration applied successfully.";
    } catch (error) {
        get("message").textContent = error.message;
    }
}

get("apply").addEventListener("click", applyConfig);

get("enabled").addEventListener("change", applyConfig);

socket.on("request", data => {
    const row = document.createElement("tr");

    const outcomeColors = {
        success: "green",
        failures: "red",
        timeouts: "yellow",
        rateLimited: "yellow",
        aborted: "muted"
    };

    const outcomeNames = {
        success: "PASSED",
        failures: "FAILURE",
        timeouts: "TIMEOUT",
        rateLimited: "RATE LIMITED",
        aborted: "ABORTED"
    };

    const values = [
        new Date(data.timestamp).toLocaleTimeString(),
        data.method,
        data.path,
        outcomeNames[data.outcome] || data.outcome,
        data.status ?? "—",
        data.latency + " ms"
    ];

    values.forEach((value, index) => {
        const cell = document.createElement("td");

        cell.textContent = value;

        if (index === 3) {
            cell.className = outcomeColors[data.outcome] || "";
        }

        row.appendChild(cell);
    });

    get("logs").prepend(row);

    while (get("logs").children.length > 100) {
        get("logs").lastElementChild.remove();
    }
});

async function sendRequest(endpoint) {
    const start = performance.now();

    try {
        const response = await fetch("/test/" + endpoint);
        const data = await response.json();

        const duration = Math.round(performance.now() - start);

        get("response").textContent =
            `HTTP ${response.status} | ${duration} ms\n\n` +
            JSON.stringify(data, null, 2);

        get("response").style.color =
            response.ok ? "#4ade80" : "#fb7185";

    } catch (error) {
        get("response").textContent = error.message;
        get("response").style.color = "#fb7185";
    }
}

document.querySelectorAll(".test-btn").forEach(button => {
    button.addEventListener("click", () => {
        sendRequest(button.dataset.endpoint);
    });
});

get("stress").addEventListener("click", async () => {
    get("stress").disabled = true;
    get("stress").textContent = "Running test...";

    const endpoints = ["users", "products", "orders"];

    try {
        const requests = [];

        for (let i = 0; i < 20; i++) {
            requests.push(
                sendRequest(endpoints[i % endpoints.length])
            );
        }

        await Promise.allSettled(requests);

    } finally {
        get("stress").disabled = false;
        get("stress").textContent = "Send 20 Requests";
    }
});

get("reset").addEventListener("click", async () => {
    try {
        const response = await fetch("/api/reset", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Reset failed");
        }

        get("response").textContent = "Statistics reset.";
    } catch (error) {
        get("response").textContent = error.message;
    }
});

socket.on("reset", () => {
    get("logs").replaceChildren();
});