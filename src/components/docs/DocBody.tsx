import Link from "next/link";
import type { ReactNode } from "react";

import { copy } from "@/content/copy";
import { withBase } from "@/lib/base-path";
import { docVars, fill, parseInline, type DocBlock, type DocContent } from "@/lib/doc-content";

/**
 * Renders a content page from content/pages/*.json inside the legal-page
 * reading column (.legal-body), so /download/, /changelog/ and the docs
 * look like /privacy-policy/ and /terms/. Server component: the text is
 * in the static HTML.
 */

/** Inline Markdown-ish text: `code`, [links](href), **bold**. */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) => {
        if (part.kind === "code") return <code key={i}>{part.text}</code>;
        if (part.kind === "bold") return <strong key={i}>{part.text}</strong>;
        if (part.kind === "link") {
          if (part.href.startsWith("/")) {
            return (
              <Link key={i} href={part.href}>
                {part.text}
              </Link>
            );
          }
          const external = /^https?:/.test(part.href);
          return (
            <a
              key={i}
              href={part.href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {part.text}
            </a>
          );
        }
        return part.text;
      })}
    </>
  );
}

type HowStep = { heading: string; image?: string; imageAlt?: string };

function Block({ block, vars }: { block: DocBlock; vars: Record<string, string> }) {
  if ("p" in block) {
    return (
      <p>
        <InlineText text={fill(block.p, vars)} />
      </p>
    );
  }
  if ("ul" in block || "ol" in block) {
    const items = "ul" in block ? block.ul : block.ol;
    const List = "ul" in block ? "ul" : "ol";
    return (
      <List>
        {items.map((li, i) => (
          <li key={i}>
            <InlineText text={fill(li, vars)} />
          </li>
        ))}
      </List>
    );
  }
  if ("code" in block) {
    return (
      <pre className="doc-code" data-lang={block.lang}>
        <code>{fill(block.code, vars)}</code>
      </pre>
    );
  }
  if ("table" in block) {
    return (
      <table className="doc-table">
        <tbody>
          {block.table.map(([label, value], i) => (
            <tr key={i}>
              <th scope="row">{fill(label, vars)}</th>
              <td>
                <InlineText text={fill(value, vars)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if ("figure" in block) {
    const step = (copy.howItWorks.steps as HowStep[])[block.figure];
    if (!step?.image) return null;
    return (
      <figure className="doc-figure">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBase(step.image)}
          alt={step.imageAlt ?? step.heading}
          width={1536}
          height={1024}
          loading="lazy"
          decoding="async"
        />
      </figure>
    );
  }
  return (
    <h3>
      <InlineText text={fill(block.h3, vars)} />
    </h3>
  );
}

/** Lead paragraphs and sections of a content page. */
export function DocBody({ doc, children }: { doc: DocContent; children?: ReactNode }) {
  const vars = docVars();
  return (
    <div className="legal-body">
      {doc.lead.map((p, i) => (
        <p key={i} className={i === 0 ? "doc-lead" : undefined}>
          <InlineText text={fill(p, vars)} />
        </p>
      ))}
      {doc.sections.map((section) => (
        <section key={section.id} aria-labelledby={section.id}>
          <h2 id={section.id}>{section.heading}</h2>
          {section.blocks.map((block, i) => (
            <Block key={i} block={block} vars={vars} />
          ))}
        </section>
      ))}
      {children}
    </div>
  );
}

/** Page shell shared by the content pages: the legal-page column with
 *  the left-aligned heading and subhead. */
export function DocPage({
  doc,
  component,
  source,
  jsonLd,
  actions,
  children,
}: {
  doc: DocContent;
  component: string;
  source: string;
  jsonLd: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <main data-component={component} data-source={source} className="legal-page doc-page">
      {jsonLd}
      <div className="page-container py-16 md:py-24">
        <div className="mx-auto max-w-[1080px]">
          <h1 className="install-page__heading">{doc.heading}</h1>
          <p className="install-page__sub">{fill(doc.sub)}</p>
          {actions}
          <DocBody doc={doc}>{children}</DocBody>
        </div>
      </div>
    </main>
  );
}
