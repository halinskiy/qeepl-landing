/**
 * One <script type="application/ld+json"> in the page body. Each page
 * renders exactly one, built in src/lib/structured-data.ts. `<` is
 * escaped so text can never close the script tag.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
