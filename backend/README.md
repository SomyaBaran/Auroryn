# Auroryn backend

## NeatLogs

The backend initializes the official NeatLogs TypeScript SDK when it starts and flushes pending traces on shutdown. To enable export, create a project API key in **NeatLogs → Settings → API Keys** and add it to `backend/.env`:

```env
NEATLOGS_API_KEY="your-project-api-key"
```

Auroryn does not currently make LLM or agent calls, so the integration intentionally does not create traces for authentication or blog endpoints. This avoids exporting passwords and user-authored content as AI telemetry.

When an AI workflow is added, wrap its top-level function with `span()`:

```ts
import { span } from "neatlogs";

export const generateSummary = span(
    { kind: "WORKFLOW", name: "generate_blog_summary" },
    async (content: string) => {
        // Call the wrapped LLM client here.
    },
);
```

For an OpenAI client, initialize NeatLogs first (already handled in `src/index.ts`) and wrap the client with `wrapOpenAI(new OpenAI())`.
