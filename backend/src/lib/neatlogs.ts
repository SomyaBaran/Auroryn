import { flush, init, shutdown } from "neatlogs";

let initialized = false;

/**
 * Starts NeatLogs once for the long-running API process. The SDK deliberately
 * remains inert in local environments until NEATLOGS_API_KEY is configured.
 */
export async function initializeNeatLogs() {
    if (initialized) return;

    await init({
        workflowName: "auroryn-api",
        tags: ["auroryn", "express"],
    });

    initialized = true;
}

/** Flush buffered spans before the server exits. */
export async function shutdownNeatLogs() {
    if (!initialized) return;

    await flush();
    await shutdown();
    initialized = false;
}
