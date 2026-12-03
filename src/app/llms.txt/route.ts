import { buildLlmsTxt } from "@/lib/llms";

/** /llms.txt (llmstxt.org), written at build time from the site's
 *  content (src/lib/llms.ts). */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
