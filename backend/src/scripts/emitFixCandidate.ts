import "dotenv/config";
import { flush, init, log, shutdown, span, trace } from "neatlogs";

const generateSummary = span(
    {
        kind: "AGENT",
        name: "generate_blog_summary",
        role: "blog-writing-assistant",
        goal: "Create a publication-ready summary with required citations.",
        captureInput: false,
        captureOutput: false,
    },
    async () => {
        log("Generated a summary for validation", { level: "INFO" });

        const summary = await trace(
            { kind: "LLM" as any, name: "generate_summary_response" },
            async () => "Auroryn makes it easy for writers to publish their stories.",
        );

        return { hasRequiredCitation: summary.includes("[") };
    },
);

const validateSummary = span(
    {
        kind: "GUARDRAIL",
        name: "validate_required_citation",
        captureInput: false,
        captureOutput: false,
    },
    async (hasRequiredCitation: boolean) => {
        if (!hasRequiredCitation) {
            throw new Error(
                "DEMO_FIX_CANDIDATE: Blog summary cannot be published because it is missing its required citation.",
            );
        }
    },
);

const publishSummary = span(
    {
        kind: "WORKFLOW",
        name: "demo_blog_publish_failure",
        captureInput: false,
        captureOutput: false,
    },
    async () => {
        log("Starting synthetic fix-candidate workflow", { level: "INFO" });
        const summary = await generateSummary();
        await validateSummary(summary.hasRequiredCitation);
    },
);

async function main() {
    if (!process.env.NEATLOGS_API_KEY) {
        throw new Error("NEATLOGS_API_KEY must be set in backend/.env");
    }

    await init({
        workflowName: "auroryn-api",
        tags: ["auroryn", "synthetic", "fix-candidate"],
        captureLogs: true,
    });

    try {
        await publishSummary();
    } catch (error) {
        // This failure is intentional: the error has already been captured on
        // the workflow span and is now ready for a NeatLogs investigation.
        console.log("Synthetic failing trace captured for NeatLogs Fixes.");
    } finally {
        await flush();
        await shutdown();
    }
}

main().catch(async (error) => {
    console.error("Failed to export NeatLogs fix candidate", error);
    await shutdown();
    process.exit(1);
});
