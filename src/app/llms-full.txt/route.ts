import { buildLlmsFullTxt } from "@/lib/llms";

/** /llms-full.txt: the text of every page in one file, for agents that
 *  read the site directly (src/lib/llms.ts). */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
