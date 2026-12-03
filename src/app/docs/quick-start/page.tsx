import { DocPage } from "@/components/docs/DocBody";
import { JsonLd } from "@/components/seo/JsonLd";
import { DOCS } from "@/lib/doc-content";
import { docGraph, docMetadata } from "@/lib/doc-pages";

/** Quick start. Text: content/pages/quick-start.json. */
export const metadata = docMetadata("quickStart");

export default function QuickStartPage() {
  return (
    <DocPage
      doc={DOCS.quickStart}
      component="QuickStartPage"
      source="src/app/docs/quick-start/page.tsx"
      jsonLd={<JsonLd data={docGraph("quickStart")} />}
    />
  );
}
