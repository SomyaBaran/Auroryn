import "dotenv/config";
import { flush, init, log, shutdown, span } from "neatlogs";

const runSetupCheck = span(
    {
        kind: "WORKFLOW",
        name: "auroryn_neatlogs_setup_check",
        captureInput: false,
        captureOutput: false,
    },
    async () => {
        log("Starting NeatLogs setup check", { level: "INFO" });

        const verifyExporter = span(
            {
                kind: "TOOL",
                name: "verify_neatlogs_exporter",
                toolName: "verify_neatlogs_exporter",
                captureInput: false,
                captureOutput: false,
            },
            async () => {
                await new Promise((resolve) => setTimeout(resolve, 100));
                return "ok";
            },
        );

        await verifyExporter();
        log("NeatLogs setup check completed", { level: "INFO" });
    },
);

async function main() {
    if (!process.env.NEATLOGS_API_KEY) {
        throw new Error("NEATLOGS_API_KEY must be set in backend/.env");
    }

    await init({
        workflowName: "auroryn-api",
        tags: ["auroryn", "setup-check"],
        captureLogs: true,
    });

    await runSetupCheck();
    await flush();
    await shutdown();

    console.log("NeatLogs setup trace exported successfully.");
}

main().catch(async (error) => {
    console.error("Failed to export NeatLogs setup trace", error);
    await shutdown();
    process.exit(1);
});
