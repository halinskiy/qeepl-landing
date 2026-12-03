import { DocPage } from "@/components/docs/DocBody";
import { JsonLd } from "@/components/seo/JsonLd";
import { DOCS } from "@/lib/doc-content";
import { docGraph, docMetadata } from "@/lib/doc-pages";

/** MCP server and qeeplctl. Text: content/pages/mcp.json, commands from
 *  content/facts.json (mcp). */
export const metadata = docMetadata("mcp");

export default function McpPage() {
  return (
    <DocPage
      doc={DOCS.mcp}
      component="McpPage"
      source="src/app/docs/mcp/page.tsx"
      jsonLd={<JsonLd data={docGraph("mcp")} />}
    />
  );
}
