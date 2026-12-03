"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { useHeroSight } from "@/components/hero/HeroSightContext";

import "./HeroCanvasDemo.css";

const DATA_SOURCE = "src/components/hero/HeroCanvasDemo.tsx";

/**
 * HeroCanvasDemo: a live HTML picture of the Qeepl canvas for the hero.
 *
 * A light frosted canvas with dark windows on a grid: a Claude terminal
 * in Qeepl's simple view docked to its task note, a terminal that needs
 * you, one that is done, a second project to the right, and the minimap.
 * The camera zooms out to the whole canvas and back, in step with the
 * tinted headline word (HeroSightContext); a click on the canvas does
 * the same.
 *
 * Everything is sized in canvas pixels of a 1180 x 720 stage and scaled
 * with container units (`--u` = one stage pixel), so the picture scales
 * with its frame in pure CSS: no JS measuring, no flash before hydration.
 *
 * The root keeps the `.hero-library-demo` class: the hero -> How it works
 * morph and the HIW window share that frame.
 */

type Chip = "needs" | "done";

type Win = {
  id: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  size?: string;
  chip?: Chip;
  /** Minimap tint: running or waiting agents are blue, finished ones red. */
  mm?: "blue" | "red" | "locked";
  body: ReactNode;
};

const WINDOWS: Win[] = [
  {
    id: "checkout",
    title: "checkout",
    x: 40,
    y: 40,
    w: 520,
    h: 420,
    mm: "blue",
    body: (
      <div className="qc-simple">
        <p className="qc-prompt">Make formatTotal round to cents, then run the tests</p>
        <p className="qc-answer">
          <span className="qc-dot" />
          <span>
            Done. <b>formatTotal</b> now rounds to cents in <b>summary.js</b>. Tests
            pass, 3 of 3.
          </span>
        </p>
        <p className="qc-meta">
          <span className="qc-star">✻</span> Done in <i>42s · 1:15 pm · Dec 3</i>
        </p>
        <hr className="qc-turn" />
        <p className="qc-prompt">Move the payment form to the new grid</p>
        <p className="qc-meta qc-working">
          <span className="qc-star qc-star--spin">✻</span> Working… <i>4m 12s</i>
        </p>
        <div className="qc-input">
          <span>❯</span>
          <span className="qc-cursor" />
        </div>
      </div>
    ),
  },
  {
    id: "note",
    title: "Checkout redesign",
    x: 568,
    y: 40,
    w: 372,
    h: 420,
    size: "<1 KB",
    body: (
      <div className="qc-note">
        <p className="qc-note__title">Checkout redesign</p>
        <div className="qc-task qc-task--working">
          <span className="qc-spinner" />
          <span>Move the payment form to the new grid</span>
        </div>
        <div className="qc-est">
          <div className="qc-est__track">
            <div className="qc-est__fill" />
          </div>
          <div className="qc-est__labels">
            <span>4 min so far</span>
            <span>estimate 10–20 min</span>
          </div>
        </div>
        <p className="qc-note__section">
          Next <span>2</span>
        </p>
        <div className="qc-task">
          <span className="qc-circle" />
          <span>Write tests for coupon codes</span>
        </div>
        <div className="qc-task">
          <span className="qc-circle" />
          <span>Check the empty cart on mobile</span>
        </div>
        <div className="qc-field">
          <p className="qc-field__q">
            <span className="qc-star">✻</span>
            <span className="qc-bubble">Empty cart is blank on mobile. Add a Back to shop link?</span>
          </p>
          <p className="qc-field__reply">› Reply</p>
        </div>
        <div className="qc-fold">
          <span>› Done</span>
          <span>3</span>
        </div>
      </div>
    ),
  },
  {
    id: "web",
    title: "web",
    x: 40,
    y: 468,
    w: 452,
    h: 212,
    chip: "needs",
    mm: "blue",
    body: (
      <div className="qc-simple">
        <p className="qc-prompt">Add the orders table and seed it</p>
        <p className="qc-answer">
          <span className="qc-dot" />
          <span>The migration is ready. Run it now?</span>
        </p>
        <ul className="qc-menu">
          <li className="is-on">❯ 1. Yes</li>
          <li>2. Yes, and don&apos;t ask again</li>
          <li>3. No</li>
        </ul>
      </div>
    ),
  },
  {
    id: "api",
    title: "api",
    x: 500,
    y: 468,
    w: 440,
    h: 212,
    chip: "done",
    mm: "red",
    body: (
      <div className="qc-simple">
        <p className="qc-prompt">Add a rate limit to /login</p>
        <p className="qc-answer">
          <span className="qc-dot qc-dot--grey" />
          <span>
            Five tries a minute per address, with a test for it. <b>48 tests</b> pass.
          </span>
        </p>
        <p className="qc-meta">
          <span className="qc-star qc-star--grey">✻</span> Done in <i>2m 31s · 1:12 pm · Dec 3</i>
        </p>
      </div>
    ),
  },
  {
    id: "ios",
    title: "ios",
    x: 948,
    y: 40,
    w: 380,
    h: 300,
    body: (
      <pre className="qc-shell">
        <span className="qc-ps">~/ios %</span> xcodebuild test -scheme App{"\n"}
        Test Suite &apos;All tests&apos; started{"\n"}
        <span className="qc-ok">✓</span> Executed 112 tests, 0 failures{"\n"}
        <span className="qc-ps">~/ios %</span> <span className="qc-cursor qc-cursor--inline" />
      </pre>
    ),
  },
  {
    id: "release",
    title: "Release 1.4",
    x: 948,
    y: 348,
    w: 380,
    h: 332,
    size: "<1 KB",
    body: (
      <div className="qc-note">
        <p className="qc-note__title">Release 1.4</p>
        <div className="qc-task">
          <span className="qc-circle" />
          <span>Bump the version</span>
        </div>
        <div className="qc-task">
          <span className="qc-circle" />
          <span>Write the changelog</span>
        </div>
        <div className="qc-task">
          <span className="qc-circle" />
          <span>Run the full test suite</span>
        </div>
      </div>
    ),
  },
  {
    id: "docs",
    title: "docs",
    x: 1380,
    y: 40,
    w: 420,
    h: 300,
    body: (
      <pre className="qc-shell">
        <span className="qc-ps">~/docs %</span> npm run dev{"\n"}
        ready on localhost:4000{"\n"}
        <span className="qc-dim">compiled in 312 ms</span>
      </pre>
    ),
  },
  {
    id: "docs-note",
    title: "Docs",
    x: 1380,
    y: 348,
    w: 420,
    h: 332,
    size: "<1 KB",
    body: (
      <div className="qc-note">
        <p className="qc-note__title">Docs</p>
        <div className="qc-task">
          <span className="qc-circle" />
          <span>Rewrite the install page</span>
        </div>
        <div className="qc-task">
          <span className="qc-circle" />
          <span>New screenshots for 1.4</span>
        </div>
      </div>
    ),
  },
  {
    id: "landing",
    title: "landing",
    x: 40,
    y: 740,
    w: 520,
    h: 300,
    mm: "red",
    body: (
      <div className="qc-simple">
        <p className="qc-prompt">Make the footer links one size smaller</p>
        <p className="qc-answer">
          <span className="qc-dot" />
          <span>Done. The links use 14 px now, the headings stay as they were.</span>
        </p>
        <p className="qc-meta">
          <span className="qc-star">✻</span> Done in <i>18s · 1:16 pm · Dec 3</i>
        </p>
      </div>
    ),
  },
  {
    id: "search",
    title: "search",
    x: 568,
    y: 740,
    w: 372,
    h: 300,
    mm: "locked",
    body: (
      <pre className="qc-shell">
        <span className="qc-ps">~/search %</span> git log --oneline -3{"\n"}
        <span className="qc-dim">a41c2e0</span> Index titles first{"\n"}
        <span className="qc-dim">9be1f37</span> Cache the last query{"\n"}
        <span className="qc-dim">52d0a8c</span> Trim the results list
      </pre>
    ),
  },
  {
    id: "worker",
    title: "worker",
    x: 948,
    y: 740,
    w: 380,
    h: 300,
    mm: "blue",
    body: (
      <div className="qc-simple">
        <p className="qc-prompt">Retry failed emails twice</p>
        <p className="qc-meta qc-working">
          <span className="qc-star qc-star--grey qc-star--spin">✻</span> Working… <i>38s</i>
        </p>
      </div>
    ),
  },
  {
    id: "htop",
    title: "htop",
    x: 1380,
    y: 740,
    w: 420,
    h: 300,
    body: (
      <pre className="qc-shell">
        <span className="qc-dim">CPU</span> <span className="qc-ok">|||||||||</span>      23%{"\n"}
        <span className="qc-dim">Mem</span> <span className="qc-ok">||||||||||||||</span> 41%{"\n"}
        <span className="qc-dim">Tasks</span> 318, 2 running
      </pre>
    ),
  },
];

// The world the windows live in, in canvas pixels. The minimap draws it
// at MM_SCALE.
const WORLD_W = 1840;
const WORLD_H = 1080;
const MM_W = 176;
const MM_SCALE = MM_W / WORLD_W;
const MM_H = Math.round(WORLD_H * MM_SCALE);

const px = (n: number) => `calc(var(--u) * ${n})`;

export function HeroCanvasDemo() {
  const { overview, toggle } = useHeroSight();
  const [reveal, setReveal] = useState<"initial" | "visible" | "reduced">("initial");

  useEffect(() => {
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "off";
    if (reduced) {
      setReveal("reduced");
      return;
    }
    const id = window.requestAnimationFrame(() => setReveal("visible"));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div
      className="hero-library-demo qc"
      data-component="HeroCanvasDemo"
      data-source={DATA_SOURCE}
      data-reveal={reveal}
      data-overview={overview ? "true" : "false"}
      data-pauseable
      role="img"
      aria-label="The Qeepl canvas: a Claude terminal docked to its task note, a terminal that needs you, one that is done, and the minimap"
      onClick={toggle}
    >
      <div className="qc-stage">
        <div className="qc-world">
          {WINDOWS.map((w) => (
            <Window key={w.id} win={w} />
          ))}
          {/* The dock: a knob on the seam between the agent and its note. */}
          <span
            className="qc-dock"
            style={{ left: px(560), top: px(40), height: px(420) }}
            aria-hidden="true"
          >
            <span className="qc-dock__knob" style={{ top: px(198) }}>
              <LinkGlyph />
            </span>
          </span>
        </div>

        <div
          className="qc-minimap"
          style={{ width: px(MM_W), height: px(MM_H) }}
          aria-hidden="true"
        >
          {WINDOWS.map((w) => (
            <span
              key={w.id}
              className={`qc-minimap__win${w.mm ? ` qc-minimap__win--${w.mm}` : ""}`}
              style={{
                left: px(w.x * MM_SCALE),
                top: px(w.y * MM_SCALE),
                width: px(w.w * MM_SCALE),
                height: px(w.h * MM_SCALE),
              }}
            />
          ))}
          <span className="qc-minimap__view" />
        </div>
      </div>
    </div>
  );
}

function Window({ win }: { win: Win }) {
  const style: CSSProperties = {
    left: px(win.x),
    top: px(win.y),
    width: px(win.w),
    height: px(win.h),
  };
  return (
    <div className={`qc-win${win.chip === "needs" ? " qc-win--needs" : ""}`} style={style}>
      <div className="qc-win__bar">
        <span className="qc-win__close" />
        <span className="qc-win__title">{win.title}</span>
        {win.chip === "needs" && <span className="qc-chip qc-chip--needs">Needs You</span>}
        {win.chip === "done" && <span className="qc-chip qc-chip--done">Done</span>}
        {win.size && !win.chip && <span className="qc-win__size">{win.size}</span>}
      </div>
      <div className="qc-win__body">{win.body}</div>
    </div>
  );
}

function LinkGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0Zm-3.9 5.3a4 4 0 0 1 0-5.7l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a2 2 0 1 0 2.8 2.8l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a4 4 0 0 1-5.6 0Zm7.1-7.1a1 1 0 0 1 0-1.4l2.1-2.1a2 2 0 1 0-2.8-2.8L11 7.5a1 1 0 1 1-1.4-1.4l2.1-2.1a4 4 0 1 1 5.6 5.7l-2.1 2.1a1 1 0 0 1-1.4-.2Z"
      />
    </svg>
  );
}
