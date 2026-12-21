// ─────────────────────────────────────────────────────────────
//  THE CHOCOLATE BOX  (top of /art)
//
//  One chocolate per artwork. The box is filled from `artGallery`
//  in lib/data.ts, so adding, removing or reordering art there
//  changes the box too. A slot left over shows an empty paper cup.
//
//  `assortment` decides which chocolate each piece gets, in order.
//  To feature something that is not in the gallery, add an entry
//  to `extras` at the bottom.
// ─────────────────────────────────────────────────────────────

import { artGallery } from "./data";

/** Chocolates per row: on wide screens, and on tall (phone) screens. */
export const BOX_COLUMNS = { wide: 7, tall: 4 };

/** The chocolate models, defined in components/chocolate-box/confections.ts. */
export type ChocolateKind =
  | "dome-drizzle" // milk dome, white drizzle
  | "white-drizzle" // white dome, dark lines
  | "nut-square" // milk square, chopped hazelnuts
  | "square-gold" // dark square, gold leaf
  | "ridged" // dark sphere with piped ridges
  | "gilded" // bronze-dusted truffle
  | "truffle" // cocoa-rolled truffle
  | "pearl" // white sphere, gold beads
  | "nut-dome" // dark dome with an almond
  | "coffee-dome" // milk dome with a coffee bean
  | "swirl" // gianduja rosette
  | "ruby-swirl" // pink rosette
  | "flower" // white base with a rose lily
  | "shell" // milk scallop shell
  | "hex" // blond hexagon
  | "bar-drizzle" // dark bar, caramel lines
  | "pyramid" // dark pyramid, raspberry crumb
  | "heart" // pink heart
  | "dark-heart" // dark heart, gold leaf
  | "caramel-cup" // dark cup of caramel
  // sculpted pieces, from public/models/choc-*.bin
  | "sculpted-swirl" // milk whirl
  | "berry-dome" // dark dome, white berries and piping
  | "lily-square" // milk square with a lily in relief
  | "pearl-square" // dark square scattered with white pearls
  | "blossom" // open flower
  | "rosette"; // white rosette, caramel tip

export type ChocolateLink = { label: string; href: string };

export type Chocolate = {
  id: string;
  kind: ChocolateKind;
  title: string;
  /** small line above the title, e.g. the gallery shelf */
  category: string;
  /** one line under the title, e.g. the medium */
  short: string;
  /** optional longer text, one string per paragraph */
  description?: string[];
  year?: string;
  /** paths in /public */
  images?: string[];
  /** optional list of tools or materials */
  tech?: string[];
  links?: ChocolateLink[];
  /** YouTube URL or a path to a video file in /public */
  video?: string;
};

/** Which chocolate goes in each slot, left to right, top to bottom. */
const assortment: ChocolateKind[] = [
  "dome-drizzle",
  "flower",
  "lily-square",
  "sculpted-swirl",
  "heart",
  "ridged",
  "shell",
  "berry-dome",
  "white-drizzle",
  "square-gold",
  "pearl-square",
  "swirl",
  "hex",
  "coffee-dome",
  "blossom",
  "nut-dome",
  "rosette",
  "caramel-cup",
  "ruby-swirl",
  "dark-heart",
  "pearl",
  "nut-square",
  "pyramid",
  "gilded",
  "bar-drizzle",
  "truffle",
  "flower",
  "sculpted-swirl",
];

const extras: Chocolate[] = [];

export const chocolates: Chocolate[] = [
  ...artGallery.flatMap((shelf) =>
    shelf.items.map((piece) => ({
      id: piece.image,
      title: piece.title,
      category: shelf.label,
      short: piece.medium,
      images: [piece.image, ...(piece.more ?? [])],
    })),
  ),
  ...extras,
].map((c, i) => ({ kind: assortment[i % assortment.length], ...c }));
