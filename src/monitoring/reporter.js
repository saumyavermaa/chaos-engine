function generateReport(stats, format = "json") {
    if (format === "json") {
        return JSON.stringify(stats, null, 2);
    }

    if (format === "csv") {
        const headers = Object.keys(stats).join(",");
        const values = Object.values(stats).join(",");

        return headers + "\n" + values;
    }

    throw new Error("Unsupported report format");
}

module.exports = generateReport;