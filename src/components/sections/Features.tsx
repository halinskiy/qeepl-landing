import { copy } from "@/content/copy";
import { withBase } from "@/lib/base-path";

const DATA_SOURCE = "src/components/sections/Features.tsx";

/**
 * Section 5: Features. A hairline-bordered grid of six cells, text on
 * top and a picture of the real Qeepl canvas at the bottom. On phones
 * each cell becomes a row with an 88 px thumbnail on the left.
 *
 * Pictures live in public/features/ (WebP, 3:2); their paths and alt
 * text come from copy.json so the words and pictures stay together.
 */
export function Features() {
  const { features } = copy;

  return (
    <section
      id="features"
      data-component="Features"
      data-source={DATA_SOURCE}
      data-tokens="color-text,color-text-muted,color-border,color-accent,font-serif,font-mono"
      className="relative w-full overflow-hidden"
    >
      <div aria-hidden className="section-blob section-blob--features" />
      <div className="page-container py-8 md:py-[52px]">
        <div className="grid grid-cols-1 gap-x-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2
              className="section-heading"
              data-component="FeaturesHeading"
              data-source={DATA_SOURCE}
              data-tokens="display-md,font-serif,lh-display,ls-display,color-text"
            >
              {features.heading}
            </h2>
          </div>
        </div>

        <div className="mt-12 features-grid md:mt-16">
          {features.cells.map((cell) => (
            <FeatureCell key={cell.heading} cell={cell} />
          ))}
        </div>
      </div>
    </section>
  );
}

type FeatureCellData = (typeof copy)["features"]["cells"][number];

function FeatureCell({ cell }: { cell: FeatureCellData }) {
  return (
    <article
      className="feature-cell"
      data-component="FeatureCell"
      data-source={DATA_SOURCE}
      data-tokens="font-serif,font-mono,color-text,color-text-muted,color-accent,color-border,color-surface"
    >
      {/* Wrap heading + body so the mobile row layout (visual left,
       *  text right) can flex them together as one column. Desktop
       *  layout (text top, visual bottom) is unaffected -- the wrap
       *  is a transparent passthrough there. */}
      <div className="feature-cell__text">
        <h3 className="feature-cell__heading">{cell.heading}</h3>
        <p className="feature-cell__body">{cell.body}</p>
      </div>
      <FeatureVisual cell={cell} />
    </article>
  );
}

function FeatureVisual({ cell }: { cell: FeatureCellData }) {
  return (
    <div
      className="feature-cell__visual"
      data-component="FeatureVisual"
      data-source={DATA_SOURCE}
      data-tokens="color-surface,color-border,radius-window"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="feature-shot"
        src={withBase(cell.image)}
        alt={cell.imageAlt}
        width={1536}
        height={1024}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}
