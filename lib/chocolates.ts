// ─────────────────────────────────────────────────────────────
//  THE CHOCOLATE BOX  (shown at the top of /art)
//
//  Every chocolate in the box is one entry in `chocolates` below.
//  Add, remove or reorder entries and the box re-lays itself out:
//  the array fills the tray left-to-right, top-to-bottom, and any
//  slot left over is shown as an empty paper cup.
//
//  Entries can be written out by hand (see "about") or built from
//  existing site data with the helpers `fromProject` / `fromArt`.
// ─────────────────────────────────────────────────────────────

import { artGallery, projects, site, skillGroups } from "./data";

/** How many chocolates sit side by side in the tray. */
export const BOX_COLUMNS = 4;

/**
 * The shape + finish of a chocolate. Each one is a separate 3D model,
 * defined in components/chocolate-box/confections.ts.
 */
export type ChocolateKind =
  | "dome-drizzle" // glossy milk dome, white drizzle
  | "nut-square" // milk square topped with chopped hazelnuts
  | "ridged" // dark sphere with piped ridges
  | "gilded" // bronze-dusted truffle
  | "nut-dome" // dark dome crowned with a whole almond
  | "truffle" // matte cocoa-rolled truffle
  | "swirl" // gianduja rosette
  | "square-gold" // glossy dark palet with gold leaf
  | "flower" // blush sugar flower praline
  | "shell" // milk chocolate scallop shell
  | "hex" // caramel-blond hexagon
  | "bar-drizzle" // dark bar with fine caramel lines
  | "pyramid" // faceted dark pyramid, raspberry crumb
  | "heart" // raspberry heart
  | "caramel-cup" // dark cup with a pool of caramel
  | "pearl"; // white chocolate pearl with gold dust

export type ChocolateLink = { label: string; href: string };

export type Chocolate = {
  /** unique id */
  id: string;
  /** which chocolate model to use */
  kind: ChocolateKind;
  /** the name on the little tag, e.g. "Hazelnut Praliné" */
  confection: string;
  /** project / section title */
  title: string;
  /** e.g. "Software Engineering", "Research", "About Me" */
  category: string;
  /** one line, shown on the hover tag */
  short: string;
  /** full description — one string per paragraph */
  description: string[];
  year?: string;
  /** paths in /public (or remote URLs allowed by next.config) */
  images?: string[];
  /** listed as the "ingredients" */
  tech?: string[];
  links?: ChocolateLink[];
  /** YouTube URL or a path to a video file in /public */
  video?: string;
};

// ── helpers ──────────────────────────────────────────────────

type Styling = Pick<Chocolate, "kind" | "confection" | "category" | "short"> &
  Partial<Chocolate>;

/** Build a chocolate from a project in lib/data.ts. */
function fromProject(slug: string, style: Styling): Chocolate {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`chocolates.ts: no project with slug "${slug}"`);
  const video = p.links?.find((l) => /youtu\.?be/.test(l.href))?.href;
  return {
    id: p.slug,
    title: p.title,
    description: [p.description],
    year: p.year,
    images: [p.image, ...(p.gallery ?? [])].filter((x): x is string => !!x),
    tech: p.tech,
    video,
    links: [
      { label: "Read the full project", href: `/projects/${p.slug}` },
      ...(p.live ? [{ label: "Live site", href: p.live }] : []),
      ...(p.source ? [{ label: "GitHub", href: p.source }] : []),
      ...(p.links ?? []).filter((l) => l.href !== video),
    ],
    ...style,
  };
}

/** Build a chocolate from a category of the art gallery in lib/data.ts. */
function fromArt(id: string, style: Styling & { description: string[] }): Chocolate {
  const c = artGallery.find((x) => x.id === id);
  if (!c) throw new Error(`chocolates.ts: no art category "${id}"`);
  return {
    id: c.id,
    title: c.label,
    images: c.items.slice(0, 4).map((i) => i.image),
    tech: [...new Set(c.items.map((i) => i.medium))],
    links: [{ label: "See the whole shelf", href: `#${c.id}` }],
    ...style,
  };
}

// ── the assortment ───────────────────────────────────────────

export const chocolates: Chocolate[] = [
  // row 1
  fromProject("pixi", {
    kind: "dome-drizzle",
    confection: "Salted Caramel Dome",
    category: "Software Engineering",
    short: "A drone that matches the framing of a reference photo.",
  }),
  fromArt("art-drawings", {
    kind: "flower",
    confection: "Rose Praline",
    category: "Creative Projects",
    short: "Graphite, colored pencil and digital pieces.",
    description: [
      "Drawings on paper and on screen — anatomical studies in graphite, colored-pencil character work, and digital illustration.",
    ],
  }),
  fromProject("rocket-engine", {
    kind: "nut-square",
    confection: "Hazelnut Praliné",
    category: "Engineering",
    short: "Propulsion trade studies for Rocket Project UCLA.",
  }),
  fromProject("star-compass", {
    kind: "gilded",
    confection: "Gold-Dusted Truffle",
    category: "Embedded",
    short: "A pointer that follows a star across the sky.",
  }),

  // row 2
  {
    id: "about",
    kind: "heart",
    confection: "Raspberry Heart",
    title: `Hello, I'm ${site.firstName}`,
    category: "About Me",
    short: "Who made all of this.",
    description: [
      `${site.tagline}.`,
      `I'm based in ${site.location}. Half of what's in this box was built with a soldering iron or a flight controller; the other half with pencils, clay and paper. I like the projects best where you can't quite tell which half they belong to.`,
    ],
    links: [
      { label: "All projects", href: "/projects" },
      ...site.socials.map((s) => ({ label: s.label, href: s.href })),
    ],
  },
  fromProject("recognition", {
    kind: "ridged",
    confection: "Espresso Ganache",
    category: "Machine Learning",
    short: "Classifiers for music genres and handwriting.",
  }),
  fromArt("art-sculpture", {
    kind: "shell",
    confection: "Sea-Salt Shell",
    category: "Creative Projects",
    short: "Papier-mâché, clay, origami and print blocks.",
    description: [
      "Things made by hand in three dimensions — papier-mâché birds, clay reliefs, carved print blocks and folded paper.",
    ],
  }),
  fromProject("satellite", {
    kind: "truffle",
    confection: "Cocoa-Rolled Truffle",
    category: "Research",
    short: "Nanocoatings that dim satellites in the night sky.",
  }),

  // row 3
  fromProject("blender", {
    kind: "square-gold",
    confection: "Palet d'Or",
    category: "3D",
    short: "A lamp-lit European street, modeled in Blender.",
  }),
  {
    id: "contact",
    kind: "pearl",
    confection: "White Chocolate Pearl",
    title: "Say hello",
    category: "Contact",
    short: "Write to me — I answer.",
    description: [
      "If something in the box caught your eye — a project, a commission, an internship, or just a question about how any of it was made — I'd love to hear from you.",
    ],
    links: [
      { label: site.email, href: `mailto:${site.email}` },
      ...site.socials.map((s) => ({ label: s.label, href: s.href })),
    ],
  },
  fromProject("orchestra", {
    kind: "swirl",
    confection: "Gianduja Rosette",
    category: "Robotics",
    short: "A Wi-Fi-synced orchestra of robotic instruments.",
  }),
  fromArt("art-builds", {
    kind: "hex",
    confection: "Honeycomb Blond",
    category: "Creative Projects",
    short: "3D prints, sculpts and game builds.",
    description: [
      "Worlds and characters built in 3D — Blender sculpts taken to painted prints, and architecture built inside games.",
    ],
  }),

  // row 4
  fromArt("art-odds", {
    kind: "pyramid",
    confection: "Dark Pyramide",
    category: "Creative Projects",
    short: "Bread, nails, photographs — the odds and ends.",
    description: [
      "Everything that doesn't fit on another shelf: bread shaped like a turtle, hand-painted nail sets, and the occasional photograph.",
    ],
  }),
  fromProject("drone", {
    kind: "nut-dome",
    confection: "Almond Dome",
    category: "Robotics",
    short: "A quadcopter that finds an object and picks it up.",
  }),
  fromArt("art-design", {
    kind: "bar-drizzle",
    confection: "Caramel-Lined Bar",
    category: "UI/UX Design",
    short: "Interface and brand design.",
    description: [
      "Web and brand design work — layout, type and color systems for small product sites.",
    ],
  }),
  {
    id: "skills",
    kind: "caramel-cup",
    confection: "Caramel Cup",
    title: "What I work with",
    category: "Skills",
    short: "Languages, hardware and design tools.",
    description: skillGroups.map(
      (g) => `${g.label} — ${g.items.map((i) => i.name).join(", ")}.`,
    ),
    links: [{ label: "See them on the home page", href: "/#skills" }],
  },
];
