// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to make the site yours.
//  Everything on the site (name, links, projects, experience)
//  is driven by the exports below.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Xiyun Hu",
  firstName: "Xiyun",
  tagline: "engineer / designer / student @ ucla",
  location: "Los Angeles, CA",
  email: "xiyunhu@ucla.edu",
  socials: [
    { label: "GitHub", icon: "github", href: "https://github.com/xiyunh" },
    {
      label: "LinkedIn",
      icon: "linkedin",
      href: "https://www.linkedin.com/in/xiyun-hu/",
    },
  ],
};

// who I've worked with or built projects for — the scrolling strip on the
// home page. Add or reorder freely.
//   what  — a few words on what the work was (shown next to the name)
//   icon  — a logo from the simple-icons package, by its export name
//   logo  — or your own file in public/logos/ (SVG or transparent PNG)
// Logos are drawn in plain white. With neither, only the name is shown.
export type Place = {
  name: string;
  what: string;
  icon?: string;
  logo?: string;
};

export const placesNote =
  "Places I've done research, programs and brand work with";

export const places: Place[] = [
  { name: "Harvard & NASA", what: "research paper", icon: "siNasa" },
  {
    name: "United Nations",
    what: "Starry Night initiative",
    icon: "siUnitednations",
  },
  { name: "Rocket Project at UCLA", what: "propulsion" },
  { name: "Penn Engineering Summer Academy", what: "robotics" },
  { name: "VT Cosmetics", what: "marketing & UGC" },
  { name: "ma:nyo", what: "marketing & UGC" },
  { name: "hince", what: "marketing & UGC" },
];

export type Skill = {
  name: string;
  /** simple-icons export name (e.g. "siPython"), "custom:<key>", or "mono:<letters>" */
  icon: string;
  /** override brand color (needed for black logos on a dark background) */
  hex?: string;
};

export type SkillGroup = { label: string; items: Skill[] };

export const skillGroups: SkillGroup[] = [
  {
    label: "Languages & Frameworks",
    items: [
      { name: "Python", icon: "siPython" },
      { name: "JavaScript", icon: "siJavascript" },
      { name: "TypeScript", icon: "siTypescript" },
      { name: "React.js", icon: "siReact" },
      { name: "Next.js", icon: "siNextdotjs", hex: "#ffffff" },
      { name: "HTML / CSS", icon: "siHtml5" },
      { name: "Tailwind CSS", icon: "siTailwindcss" },
      { name: "Java", icon: "siOpenjdk", hex: "#f89820" },
    ],
  },
  {
    label: "Hardware & Engineering",
    items: [
      { name: "Fusion 360", icon: "siAutodesk", hex: "#ff6b00" },
      { name: "SolidWorks", icon: "siDassaultsystemes", hex: "#da291c" },
      { name: "KiCad", icon: "siKicad" },
      { name: "Raspberry Pi", icon: "siRaspberrypi" },
      { name: "Arduino", icon: "siArduino" },
      { name: "MATLAB", icon: "mono:M", hex: "#e16737" },
      { name: "C / C++", icon: "siCplusplus" },
      { name: "Supabase", icon: "siSupabase" },
    ],
  },
  {
    label: "Design & Creative",
    items: [
      { name: "Figma", icon: "siFigma" },
      { name: "Blender 3D", icon: "siBlender" },
      { name: "Adobe Creative Suite", icon: "custom:adobe", hex: "#ff0000" },
      { name: "Canva", icon: "mono:C", hex: "#00c4cc" },
      { name: "Framer", icon: "siFramer" },
      { name: "Three.js", icon: "siThreedotjs", hex: "#ffffff" },
      { name: "DaVinci Resolve", icon: "siDavinciresolve", hex: "#6fa8dc" },
      { name: "Unity", icon: "siUnity" },
    ],
  },
  {
    label: "Tools & Productivity",
    items: [
      { name: "Microsoft Office", icon: "custom:microsoft", hex: "#f25022" },
      { name: "Excel", icon: "mono:X", hex: "#1d6f42" },
      { name: "Notion", icon: "siNotion", hex: "#ffffff" },
      { name: "Codex + Claude Code", icon: "siClaude" },
      { name: "Git / GitHub", icon: "siGithub", hex: "#ffffff" },
      { name: "Jira", icon: "siJira" },
      { name: "Google Workspace", icon: "siGoogle" },
      { name: "LaTeX", icon: "siLatex" },
    ],
  },
];

export type ArtPiece = {
  title: string;
  medium: string;
  image: string;
  w: number;
  h: number;
  // more pictures of the same piece — the card then gets arrows to flip through them
  more?: string[];
};

export type ArtCategory = { id: string; label: string; items: ArtPiece[] };

// the art shown on /art — one chocolate per piece (see lib/chocolates.ts)
export const artGallery: ArtCategory[] = [
  {
    id: "art-drawings",
    label: "Drawings & Digital",
    items: [
      {
        title: "Graphite Studies",
        medium: "graphite",
        image: "/art/heart-study.jpg",
        w: 662,
        h: 800,
        more: [
          "/art/halle-bailey.jpg",
          "/art/bat.jpg",
          "/art/zentangle.jpg",
          "/art/cubism.jpg",
        ],
      },
      {
        title: "Colored Pencil",
        medium: "colored pencil",
        image: "/art/frog.jpg",
        w: 403,
        h: 455,
        more: [
          "/art/hermit-crab.jpg",
          "/art/seahorse-soup.jpg",
          "/art/octopus-plushies.jpg",
          "/art/trash-can.jpg",
          "/art/president-pork.jpg",
        ],
      },
      {
        title: "Character Drawings",
        medium: "colored pencil, paint & ink",
        image: "/art/sailor-moon.jpg",
        w: 646,
        h: 746,
        more: ["/art/sanrio.jpg", "/art/snoopy.jpg", "/art/jerry.jpg"],
      },
      {
        title: "Adventures of Smurf Cat",
        medium: "ballpoint pen & recycled newspaper",
        image: "/art/smurf-cat.jpg",
        w: 300,
        h: 388,
      },
      {
        title: "Sketchbook Doodles",
        medium: "pencil & ink",
        image: "/art/doodle-01.jpg",
        w: 368,
        h: 492,
        more: [
          "/art/doodle-02.jpg",
          "/art/doodle-03.jpg",
          "/art/doodle-04.jpg",
          "/art/doodle-05.jpg",
          "/art/doodle-06.jpg",
          "/art/doodle-07.jpg",
          "/art/doodle-08.jpg",
          "/art/doodle-09.jpg",
        ],
      },
      {
        title: "Handsome Squidward",
        medium: "digital",
        image: "/art/handsome-squidward.jpg",
        w: 494,
        h: 512,
      },
      {
        title: "Pancakes",
        medium: "Desmos graph",
        image: "/art/pancakes.jpg",
        w: 1002,
        h: 792,
        more: [
          "/art/pancakes-step-1.jpg",
          "/art/pancakes-step-2.jpg",
          "/art/pancakes-step-3.jpg",
          "/art/pancakes-strawberry.jpg",
          "/art/pancakes-eq-1.jpg",
          "/art/pancakes-eq-2.jpg",
          "/art/pancakes-eq-3.jpg",
        ],
      },
    ],
  },
  {
    id: "art-sculpture",
    label: "Sculpture & Craft",
    items: [
      {
        title: "Hummingbird",
        medium: "papier-mâché",
        image: "/art/hummingbird.jpg",
        w: 556,
        h: 484,
        more: ["/art/hummingbird-3.jpg", "/art/hummingbird-2.jpg"],
      },
      {
        title: "Balloon Dog",
        medium: "clay & Blender",
        image: "/art/balloon-dog-clay.jpg",
        w: 360,
        h: 360,
        more: [
          "/art/balloon-dog-render-1.jpg",
          "/art/balloon-dog-render-2.jpg",
          "/art/balloon-dog-wire.jpg",
        ],
      },
      {
        title: "Starry Night",
        medium: "clay tile",
        image: "/art/starry-night-relief.jpg",
        w: 674,
        h: 642,
      },
      {
        title: "Koi",
        medium: "relief printmaking",
        image: "/art/koi-print.jpg",
        w: 674,
        h: 642,
      },
      {
        title: "Blossom Dragon",
        medium: "origami & papier-mâché",
        image: "/art/origami-dragon.jpg",
        w: 674,
        h: 880,
        more: ["/art/origami-dragon-2.jpg"],
      },
      {
        title: "Paper Bouquets",
        medium: "origami",
        image: "/art/paper-bouquets.jpg",
        w: 738,
        h: 737,
      },
      {
        title: "Lantern",
        medium: "found items",
        image: "/art/lantern.jpg",
        w: 652,
        h: 820,
        more: ["/art/lantern-2.jpg"],
      },
      {
        title: "Record",
        medium: "painted vinyl record",
        image: "/art/record.jpg",
        w: 738,
        h: 738,
      },
    ],
  },
  {
    id: "art-builds",
    label: "3D & Game Builds",
    items: [
      {
        title: "Student of Swamp U",
        medium: "Blender sculpt, 3D printed & painted",
        image: "/art/figurine-painted.jpg",
        w: 1179,
        h: 1548,
        more: ["/art/figurine-sculpt.jpg"],
      },
      {
        title: "Nurse Bear",
        medium: "3D sculpt",
        image: "/art/nurse-bear.jpg",
        w: 1066,
        h: 1084,
      },
      {
        title: "Blender Creation",
        medium: "Blender",
        image: "/art/blender-street.jpg",
        w: 1600,
        h: 1000,
      },
      {
        title: "Vending Machine",
        medium: "Blender & Spline",
        image: "/art/vending-day.jpg",
        w: 560,
        h: 304,
        more: [
          "/art/vending-night.jpg",
          "/art/vending-early.jpg",
          "/art/vending-spline.jpg",
          "/art/vending-mesh.jpg",
          "/art/vending-blockout.jpg",
          "/art/vending-water.jpg",
          "/art/vending-coke.jpg",
          "/art/vending-coffee.jpg",
          "/art/vending-can.jpg",
          "/art/vending-chips.jpg",
        ],
      },
      {
        title: "Studio Builds",
        medium: "Roblox Studio",
        image: "/art/studio-courtyard.jpg",
        w: 560,
        h: 298,
        more: [
          "/art/studio-windows.jpg",
          "/art/studio-doors.jpg",
          "/art/studio-lamp.jpg",
          "/art/studio-lantern.jpg",
          "/art/studio-ornament-1.jpg",
          "/art/studio-ornament-2.jpg",
          "/art/studio-mushrooms-1.jpg",
          "/art/studio-mushrooms-2.jpg",
          "/art/roblox-commission.jpg",
        ],
      },
      {
        title: "Bloxburg Builds",
        medium: "Bloxburg",
        image: "/art/bloxburg-01.jpg",
        w: 1925,
        h: 1025,
        more: [
          "/art/bloxburg-02.jpg",
          "/art/bloxburg-03.jpg",
          "/art/bloxburg-04.jpg",
          "/art/bloxburg-05.jpg",
          "/art/bloxburg-06.jpg",
          "/art/bloxburg-07.jpg",
          "/art/bloxburg-08.jpg",
          "/art/bloxburg-09.jpg",
          "/art/bloxburg-10.jpg",
          "/art/bloxburg-11.jpg",
          "/art/bloxburg-mansion.jpg",
        ],
      },
    ],
  },
  {
    id: "art-design",
    label: "Design",
    items: [
      {
        title: "bearly",
        medium: "web design",
        image: "/art/bearly-hero.jpg",
        w: 1600,
        h: 782,
        more: ["/art/bearly-collection.jpg"],
      },
      {
        title: "Playlist Covers",
        medium: "digital",
        image: "/art/cd-01.jpg",
        w: 938,
        h: 934,
        more: [
          "/art/cd-02.jpg",
          "/art/cd-03.jpg",
          "/art/cd-04.jpg",
          "/art/cd-05.jpg",
          "/art/cd-06.jpg",
          "/art/cd-07.jpg",
          "/art/cd-08.jpg",
        ],
      },
      {
        title: "AP Capstone Hoodie",
        medium: "apparel design",
        image: "/art/hoodie-back.jpg",
        w: 344,
        h: 301,
        more: ["/art/hoodie-front.jpg"],
      },
      {
        title: "Logos",
        medium: "logo design",
        image: "/art/logo-starry-night.jpg",
        w: 413,
        h: 415,
        more: ["/art/logo-science-club.jpg"],
      },
    ],
  },
  {
    id: "art-odds",
    label: "Odds & Ends",
    items: [
      {
        title: "Turtle Bread",
        medium: "bread",
        image: "/art/turtle-bread.jpg",
        w: 678,
        h: 800,
      },
      {
        title: "Blossom Set",
        medium: "nail art",
        image: "/art/nail-art.jpg",
        w: 1179,
        h: 972,
      },
      {
        title: "Braided Plant Bunnies",
        medium: "foxtail grass",
        image: "/art/plant-bunnies.jpg",
        w: 1050,
        h: 1050,
      },
    ],
  },
];

export type Project = {
  slug: string;
  title: string;
  tags: string[];
  description: string;
  // optional — the year label is hidden when omitted
  year?: string;
  // optional — people you built it with, shown as "With" on the project page
  collaborators?: string[];
  tech: string[];
  // optional links — omit either one and its button disappears
  live?: string;
  source?: string;
  // extra labelled links (videos, papers, writeups) — rendered after live/source
  links?: { label: string; href: string }[];
  // optional screenshot placed in /public — falls back to a generated
  // preview panel when omitted
  image?: string;
  // extra photos shown beneath the preview on the archive page
  gallery?: string[];
  // two hex colors used by the generated preview panel
  gradient: [string, string];
  // the long-form write-up on the project's own page
  study?: Study;
};

// A project page reads top to bottom: the line over the cover image, a short
// lead, a row of numbers, then sections. Each section can end with image
// slots: give a slot a `src` (a path in /public) to show a picture, or leave
// it empty to show a "placeholder image" block until one is ready.
// For a chart or table, also give its pixel size (`w`, `h`): it is then shown
// whole on a white panel instead of cropped to fill the slot.
// `dark: true` puts it on a dark panel instead, for drawings with a dark background.
export type StudyImage = {
  src?: string;
  caption?: string;
  w?: number;
  h?: number;
  dark?: boolean;
};
export type Study = {
  /** one line laid over the cover image */
  tagline: string;
  /** a sentence or two under the cover */
  lead: string;
  stats?: { value: string; label: string }[];
  /** `code` is an optional block of formulas or code, shown in monospace under the text */
  sections: {
    heading: string;
    body: string[];
    code?: string;
    images?: StudyImage[];
  }[];
};

export const projects: Project[] = [
  {
    slug: "photo-matching-drone",
    title: "Reference Photo Matching Drone",
    tags: ["Computer Vision", "Drones"],
    description:
      "Hand it a reference photo and it works out where the camera stood. MoveNet pose estimation feeds a multi-hypothesis PnP solve against 3D body and head templates, recovering the camera's azimuth, elevation, distance, and framing. A live matcher then runs the same pipeline on the camera feed and issues drone directives — orbit, ascend, move closer — plus coaching for the subject, auto-capturing the moment the composition locks.",
    year: "2026",
    image: "/projects/matching-drone-code.png",
    tech: [
      "Python",
      "OpenCV",
      "ONNX Runtime",
      "MoveNet",
      "PnP Pose Estimation",
      "MAVSDK-ready",
    ],
    source: "https://github.com/xiyunh/pixi",
    gradient: ["#cdb7f3", "#1f1a2e"],
    study: {
      tagline: "Show it a photo. It finds where the camera stood.",
      lead: "It takes a reference photo, works out where the camera was, then guides a drone and its subject until the live shot matches.",
      stats: [
        { value: "17", label: "body keypoints per frame" },
        { value: "2", label: "pose solves: torso and head" },
        { value: "8", label: "matching frames before it shoots" },
      ],
      sections: [
        {
          heading: "Overview",
          body: [
            "Hand it a reference photo and it works out where the camera stood. It then watches a live camera feed and says how to move until the composition matches, and takes the shot.",
            "The code is two Python files. One analyses a picture and compares two analyses. The other is the live loop. For now the live loop runs on a webcam and a person carries out the moves; the matching logic is kept separate from the camera so a drone can take that person's place.",
          ],
        },
        {
          heading: "The problem",
          body: [
            "A reference photo shows the result, not how it was taken. Recreating it means knowing where the camera was relative to the person: how far around them, how high, how far away, and how they sit in the frame.",
          ],
        },
        {
          heading: "Step 1: find the body",
          body: [
            "Each image goes through MoveNet Thunder, a single-person pose model, run with ONNX Runtime. The image is letterboxed to 256 × 256 and the model returns 17 keypoints (nose, eyes, ears, shoulders, elbows, wrists, hips, knees, ankles), each with a confidence. Anything under 0.30 is ignored.",
          ],
        },
        {
          heading: "Step 2: where the camera stood",
          body: [
            "Nine of those points barely move relative to each other: nose, eyes, ears, shoulders and hips. The code holds a small 3D template of where they sit on a body. Given the 2D points in the photo and the 3D template, a perspective-n-point (PnP) solve finds the camera position that would project one onto the other. At least five of the nine must be visible.",
            "The camera position is then expressed in the person's own frame as two angles and a distance. Azimuth is how far around the person the camera is: 0° is straight in front, +90° is at their right, 180° is behind. Elevation is how far above or below: positive is a high angle.",
            "The focal length is not known for a photo off the internet, so it is assumed to be 1.2 times the image width. The distance that comes out is relative, not in metres, but the same assumption is used for the reference and the live feed, so the bias cancels when the two are compared.",
          ],
          code: `C    = -Rᵀ · t                       # camera centre in the person's frame
dist = |C|
az   = atan2(-C.x, C.z)                # + = camera at the person's right
el   = asin(C.y / dist)                # + = camera above`,
        },
        {
          heading: "Step 3: front or back",
          body: [
            "Shoulders and hips are nearly flat, so a view from the front and its mirror from behind project almost the same points. A single solve can land on either.",
            "The solver therefore starts from four azimuths (0°, 90°, 180°, −90°) and also solves the mirror of every distinct answer, so both sides are always in the pool. Two cues then vote for front or back: which shoulder appears on which side of the image, and whether the eyes and nose are clearly visible. They are treated as votes, not verdicts, because MoveNet can swap left and right labels on someone facing away. The votes are overruled only when the other side fits more than 1.5 times better.",
            "When both sides fit about equally, the second answer is kept as an alternative and the result is marked low-confidence.",
          ],
        },
        {
          heading: "Step 4: the head",
          body: [
            "A second, smaller solve uses only nose, eyes and ears against a head template. It gives head yaw and pitch in the same convention, and from those how far the head is turned relative to the body.",
            "With so few points this solve is easy to fool, so it is thrown out unless at least four points are visible and the fit error is under half the size of the head in the image.",
          ],
        },
        {
          heading: "The shot spec",
          body: [
            "Everything is collected into one record per image: azimuth, elevation, relative distance, head yaw and pitch, how tall the subject is as a fraction of the frame, where they are centred, and the shot type. Shot type comes from the lowest joints in view: ankles mean full body, knees three-quarter, hips half body, otherwise a close-up.",
          ],
        },
        {
          heading: "Comparing two shots",
          body: [
            "The compare step subtracts the live spec from the reference and turns each difference into an instruction once it passes a threshold. More than 8° of azimuth becomes an orbit, more than 5° of elevation becomes ascend or descend, a 6% difference in subject height becomes move closer or move back, and an 8% offset in centring becomes a yaw or strafe.",
            "Head differences become coaching for the person instead of moves for the camera: turn your head past 12°, tilt your chin past 10°. When no camera move is left, the instruction list is just: hold and shoot.",
          ],
          code: `d_az = (ref["azimuth_deg"] - live["azimuth_deg"] + 180) % 360 - 180
d_el = ref["elevation_deg"] - live["elevation_deg"]
d_h  = ref["subject_height_frac"] - live["subject_height_frac"]

if abs(d_az) > 8:  moves.append(f"orbit toward subject {'right' if d_az > 0 else 'left'} {abs(d_az):.0f} deg")
if abs(d_el) > 5:  moves.append(f"{'ascend' if d_el > 0 else 'descend'} ({abs(d_el):.0f} deg)")
if abs(d_h) > 0.06: moves.append("move closer" if d_h > 0 else "move back")`,
        },
        {
          heading: "The live loop",
          body: [
            "The reference is analysed once. Every camera frame then goes through the same pipeline and is compared against it. The live window draws the skeleton, both specs, the current instructions and a score bar.",
            "Raw per-frame angles jitter, so they are smoothed with a moving average. Azimuth is averaged as a point on a circle (its cosine and sine) so that going from 359° to 1° does not swing through 180°. If a frame is ambiguous between front and back, it is resolved toward the previous estimate.",
            "It takes the picture only when the instruction list has been clear for 8 frames in a row, then waits 45 frames before it can shoot again. It triggers on the list being clear, not on the overall score, because a score can pass while one axis still needs a move. The saved frame is the clean one, without the overlay.",
          ],
          code: `# smooth azimuth as a unit vector, not as a number
v = np.array([math.cos(az), math.sin(az)])
self._az_vec = (1 - a) * self._az_vec + a * v          # a = 0.35
az_smoothed  = math.degrees(math.atan2(self._az_vec[1], self._az_vec[0]))`,
        },
        {
          heading: "Where it stands",
          body: [
            "The matcher works end to end on a webcam, with a person as the thing that moves. The class that does the matching only takes frames in and gives state out, so replacing the webcam with a drone's video link and sending velocity commands through MAVSDK is the remaining step.",
          ],
        },
      ],
    },
  },
  {
    slug: "sensor-board",
    title: "Capacitive Sensing Board",
    tags: ["Electronics", "PCB Design"],
    year: "2026",
    description:
      "A two-layer ESP32-S3 board that reads capacitance and temperature — schematic, layout and bill of materials done in Fusion 360 Electronics, with 34 parts for $17.87.",
    image: "/projects/sensor-labels.jpg",
    tech: [
      "Fusion 360 Electronics",
      "ESP32-S3",
      "FDC2214",
      "I2C",
      "PCB Layout",
    ],
    gradient: ["#e0483a", "#1a0f0e"],
    study: {
      tagline: "Capacitance and temperature on one small board.",
      lead: "A two-layer ESP32-S3 board that reads capacitance and temperature, taken from schematic to routed layout and a priced bill of materials.",
      stats: [
        { value: "34", label: "parts placed" },
        { value: "$17.87", label: "bill of materials" },
        { value: "33 × 69 mm", label: "board outline" },
        { value: "2", label: "copper layers" },
      ],
      sections: [
        {
          heading: "Overview",
          body: [
            "The board pairs an ESP32-S3 module with a capacitance-to-digital converter and an analog temperature sensor. I drew the schematic, made the part footprints, laid out and routed the board, and priced every part.",
          ],
          images: [
            {
              src: "/projects/sensor-place.jpg",
              w: 1050,
              h: 1510,
              dark: true,
              caption:
                "Parts placed on the board in Fusion 360, before routing. The yellow lines are the connections still to be routed.",
            },
            {
              src: "/projects/sensor-labels.jpg",
              w: 1500,
              h: 1080,
              dark: true,
              caption: "The same layout with part names shown.",
            },
          ],
        },
        {
          heading: "The controller",
          body: [
            "The schematic is split into blocks. The first is the ESP32-S3 module with its reset and boot buttons, two debug LEDs and a micro-USB port.",
          ],
          images: [
            {
              src: "/projects/sensor-sch-a.jpg",
              w: 2000,
              h: 840,
              dark: true,
              caption:
                "Schematic: the ESP32-S3 with its buttons, USB port and debug LEDs on the left, power management on the right.",
            },
          ],
        },
        {
          heading: "Sensing",
          body: [
            "Capacitance is read by a TI FDC2214. Each of its two channels has a 10 µH inductor and a 10 pF capacitor as its tank, a 40 MHz oscillator provides the reference clock, and the chip talks to the ESP32 over I2C with 10 kΩ pull-ups. One channel runs out to a pair of large pads on the board, one on the signal and one on ground.",
            "A TMP236 temperature sensor feeds an analog pin on the ESP32.",
          ],
          images: [
            {
              src: "/projects/sensor-sch-b.jpg",
              w: 2000,
              h: 880,
              dark: true,
              caption:
                "Schematic: the temperature sensor (left) and the capacitance converter with its two tank circuits and clock.",
            },
          ],
        },
        {
          heading: "Power",
          body: [
            "The board runs from USB or from a 5 V pin header. A P-channel MOSFET and a Schottky diode sit between the two inputs, a 3.3 V regulator supplies everything else, and a Zener diode and a power LED sit on the 3.3 V rail.",
          ],
        },
        {
          heading: "Layout",
          body: [
            "The outline is 33 × 69 mm with rounded corners. The ESP32 module sits at one end with its antenna at the board edge, the converter and its tank circuits sit at the other end beside the sensing pads, and the power parts run down one side.",
            "Almost all routing is on the top layer over a ground pour. Twelve vias carry a handful of traces to the bottom layer where they need to cross.",
          ],
        },
        {
          heading: "Bill of materials",
          body: [
            "The parts list has 20 line items and 34 parts, all sourced from DigiKey, for $17.87 a board. The converter is the largest single cost at $6.92, followed by the ESP32-S3 module at $2.80 and the oscillator at $2.00.",
          ],
        },
      ],
    },
  },
  {
    slug: "rocket-engine",
    title: "Rocket Engine Performance Analysis",
    tags: ["Aerospace", "Propulsion"],
    description:
      "Propulsion work for Rocket Project UCLA. I ran parametric analyses of engine performance with RocketCEA — sweeping chamber pressure, O/F ratio, and nozzle expansion ratio within the design constraints — and built the thrust models and trade-off plots in Python and MATLAB used to tighten constraints on nozzle geometry, injector flow rate, and materials.",
    year: "2026",
    image: "/projects/rocket-thrust-map.png",
    tech: ["RocketCEA", "Python", "MATLAB", "NumPy / Matplotlib"],
    gradient: ["#f5b0bd", "#2a1a1e"],
    study: {
      tagline: "Sweeping the design space of a rocket engine.",
      lead: "Propulsion work for Rocket Project UCLA: parametric analyses of engine performance, and the thrust models and trade-off plots built from them.",
      stats: [{ value: "3", label: "parameters swept" }],
      sections: [
        {
          heading: "Overview",
          body: [
            "Propulsion work for Rocket Project UCLA, analysing how engine performance changes across the design space.",
          ],
          images: [{}],
        },
        {
          heading: "The approach",
          body: [
            "I ran parametric analyses of engine performance with RocketCEA, sweeping chamber pressure, O/F ratio, and nozzle expansion ratio within the design constraints.",
            "From those runs I built thrust models and trade-off plots in Python and MATLAB.",
          ],
          images: [{}, {}],
        },
        {
          heading: "What it was used for",
          body: [
            "The models and plots were used to tighten constraints on nozzle geometry, injector flow rate, and materials.",
          ],
          images: [{}],
        },
      ],
    },
  },
  {
    slug: "recognition",
    title: "Music Genre & Handwriting Recognition",
    tags: ["Machine Learning", "Python"],
    year: "2026",
    collaborators: ["Zachary Song", "Ling Casenas", "Trevor Tan"],
    description:
      "Two classifiers built from the ground up. A CNN that reads mel-spectrograms of 3-second audio clips to name one of ten genres — ensembling three seeds lifted test accuracy from 80.5% to 86% per track. And a PyTorch digit recognizer trained on MNIST that reaches 96.89% test accuracy.",
    image: "/projects/mnist-confusion-matrix.jpg",
    tech: ["Python", "PyTorch", "torchaudio", "Keras", "CNNs", "Google Colab"],
    links: [
      { label: "GTZAN report", href: "/projects/gtzan-report.pdf" },
      { label: "MNIST slides", href: "/projects/mnist-slides.pdf" },
    ],
    gradient: ["#b9d2f2", "#141c2a"],
    study: {
      tagline: "Two classifiers, built from the ground up.",
      lead: "A CNN that names the genre of a music clip from its mel-spectrogram, and a PyTorch digit recognizer trained on MNIST.",
      stats: [
        { value: "86%", label: "genre accuracy per track" },
        { value: "96.89%", label: "MNIST test accuracy" },
        { value: "10", label: "genres" },
        { value: "3", label: "models ensembled" },
      ],
      sections: [
        {
          heading: "Overview",
          body: [
            "Two group projects in classification. The first predicts one of ten music genres from an audio sample by turning the audio into an image and classifying that. The second reads handwritten digits.",
            "For the genre model we also tested whether averaging three copies of the same network beats relying on one. It does.",
          ],
        },
        {
          heading: "Music genre: the data",
          body: [
            "We used the GTZAN dataset: 1,000 tracks, 100 for each of ten genres, each 30 seconds long and sampled at 22,050 Hz. One jazz file turned out to be corrupted, leaving 999 usable tracks.",
            "The dataset ships with ready-made spectrogram images, but we generated our own from the raw audio. That gave us control over the number of mel bands, the decibel scaling and the output size, and real numeric values instead of colour screenshots of a plot.",
            "Each track becomes a mel-spectrogram with a 2,048-sample window, a 512-sample hop (about 23 ms a step) and 128 mel bands, scaled to decibels. It is then cut into ten 3-second segments, and each segment is scaled between 0 and 1.",
            "Segmenting was the biggest single gain. Before it, the model reached about 90% accuracy on the training set and 10% on validation: it had memorised the training tracks and was guessing on everything else. The train and test split is done by track, so segments of one song never land on both sides.",
          ],
        },
        {
          heading: "Music genre: the model",
          body: [
            "The network takes a 128 × 256 input and has four convolutional blocks. Each block is two 3 × 3 convolutions, each followed by batch normalisation, then max pooling to halve the resolution. Two stacked convolutions see a larger area than one and add a second non-linearity.",
            "Lowering the batch-normalisation momentum from 0.99 to 0.85 helped the model adapt faster and got validation accuracy off 10%. Global average pooling at the end replaced flattening, which had been far too slow to train.",
            "The ensemble is three of these networks trained with different seeds, with their predictions averaged.",
          ],
        },
        {
          heading: "Music genre: results",
          body: [
            "A single network reached 75.9% accuracy per segment and 80.5% per track. The ensemble reached 81% per segment and 86% per track.",
            "Classical had perfect recall: the ensemble caught all 20 classical test tracks. Metal had perfect precision. Rock was the hardest genre to recognise, and pop had the lowest precision, which suggests the model falls back on pop as its default guess.",
            "The main lesson was that data quantity, data quality and normalisation mattered more than model size. Our first network had around 1.2 million parameters; cutting it to about 30,000 made it train faster and it may also have been more accurate.",
          ],
        },
        {
          heading: "Handwriting: the data",
          body: [
            "The digit recognizer is written in PyTorch and trained on MNIST: 28 × 28 greyscale images of handwritten digits, loaded in batches of 64.",
          ],
          images: [
            {
              src: "/projects/mnist-digits.png",
              w: 579,
              h: 463,
              caption: "A sample of the MNIST digits the model trains on.",
            },
          ],
        },
        {
          heading: "Handwriting: the model",
          body: [
            "The first version was three fully connected layers (784 to 128 to 64 to 10) with ReLU and dropout of 0.3 between them.",
            "The final version has four layers (784 to 128 to 128 to 64 to 10) and adds two skip connections: the flattened input is projected to 128 values and added to the first layer's output, and the first layer's output is added to the second's.",
          ],
          images: [
            {
              src: "/projects/mnist-loss.png",
              w: 615,
              h: 484,
              caption: "Training loss over roughly 4,700 iterations.",
            },
          ],
        },
        {
          heading: "Handwriting: results",
          body: [
            "The model reaches 96.89% accuracy on the test set. Its most common mistake is reading a 9 as a 4, which it did 32 times.",
            "Next steps we noted: a grid search over the hyperparameters, and the EMNIST dataset, which adds letters.",
          ],
          images: [
            {
              src: "/projects/mnist-confusion.png",
              w: 736,
              h: 644,
              caption:
                "Confusion matrix on the test set. Rows are the true digit, columns the predicted one.",
            },
          ],
        },
      ],
    },
  },
  {
    slug: "drone",
    title: "Autonomous Drone",
    tags: ["Robotics", "Autonomy"],
    year: "2025",
    collaborators: [
      "Inderpreet Singh",
      "Miguel Marasigan",
      "Ruth Qiao",
      "Lisa Lee",
    ],
    description:
      "A custom quadcopter built to find an object, fly to it, and pick it up on its own — a 3D-printed frame designed in Fusion 360 around a Pixhawk flight controller, with a camera and a servo-driven grabber positioned in its field of view.",
    image: "/projects/drone-bench.jpg",
    tech: [
      "Pixhawk",
      "Fusion 360",
      "3D Printing",
      "FlySky RC",
      "Brushless Motors & ESCs",
      "EMAX ECO II 2306",
    ],
    gradient: ["#cdb7f3", "#1f1a2e"],
    study: {
      tagline: "Find it, fly to it, pick it up.",
      lead: "A custom quadcopter built to find an object, fly to it, and pick it up on its own.",
      stats: [
        { value: "4", label: "motors, EMAX ECO II 2306" },
        { value: "3", label: "blades per propeller" },
        { value: "5", label: "people on the team" },
      ],
      sections: [
        {
          heading: "Overview",
          body: [
            "A custom quadcopter built to find an object, fly to it, and pick it up on its own. We built it as a team of five, under the name Team Stability.",
          ],
          images: [
            {
              src: "/projects/drone-bench.jpg",
              w: 776,
              h: 1034,
              dark: true,
              caption: "The drone on the bench during assembly.",
            },
            {
              src: "/projects/drone-flight.jpg",
              w: 1179,
              h: 737,
              dark: true,
              caption: "In the air, with the grabber hanging below.",
            },
          ],
        },
        {
          heading: "Goals",
          body: [
            "For the final design review we set five targets: correct calibration, good stability, reliability, a build that is electrically and mechanically sound, and a drone that flies.",
          ],
        },
        {
          heading: "The build",
          body: [
            "The frame is 3D-printed, designed in Fusion 360 around a Pixhawk flight controller. A camera looks for the object, and a servo-driven grabber is positioned in its field of view.",
            "The motors are EMAX ECO II 2306 units supplied by the instructor. For propellers we chose three-blade ones over two-blade, for more blades on the same motor.",
          ],
          images: [
            {
              src: "/projects/drone-thrust-power.png",
              w: 905,
              h: 563,
              caption:
                "Thrust against power across our eight tests (T1 to T8).",
            },
          ],
        },
        {
          heading: "What went wrong",
          body: [
            "At the review flight the drone lifted off and came straight back down. Two things caused it: the arms were not screwed down tightly enough, and the calibration was off.",
          ],
        },
        {
          heading: "Next time",
          body: [
            "Hold the arms with properly tightened bolts and less tape, calibrate the drone more carefully, and tie down the wiring and electronics better.",
          ],
        },
      ],
    },
  },
  {
    slug: "star-compass",
    title: "Star Compass",
    tags: ["Embedded", "Astronomy"],
    year: "2025",
    description:
      "A two-axis pointer that aims an arrow at a chosen star and keeps it there as the sky turns. An Arduino converts the star's RA/Dec to altitude and azimuth from local sidereal time — J2000 day count, GMST, and the alt-az transform written from scratch — and drives two stepper motors, re-aiming every second and unwrapping azimuth so it never spins the long way around north.",
    image: "/projects/star-compass-cover.jpg",
    tech: [
      "Arduino",
      "C++",
      "AccelStepper",
      "28BYJ-48 Steppers",
      "Spherical Astronomy",
      "SolidWorks",
      "3D Printing",
    ],
    source: "https://github.com/xiyunh/starcompass",
    gradient: ["#a9c3f0", "#151b2b"],
    study: {
      tagline: "An arrow that stays on a star as the sky turns.",
      lead: "A two-axis pointer that aims at a chosen star and keeps it there, with the astronomy written from scratch on an Arduino.",
      stats: [
        { value: "2", label: "axes" },
        { value: "1 s", label: "between re-aims" },
        { value: "3", label: "printed parts" },
      ],
      sections: [
        {
          heading: "Overview",
          body: [
            "A two-axis pointer that aims an arrow at a chosen star and keeps it there as the sky turns.",
          ],
          images: [
            {
              src: "/projects/star-compass-built.jpg",
              w: 1350,
              h: 1500,
              dark: true,
              caption:
                "The finished compass: the pointer on its motor, on a turntable over the base.",
            },
            {
              src: "/projects/star-compass-wiring.jpg",
              w: 1440,
              h: 1600,
              dark: true,
              caption:
                "Inside the base: the microcontroller on a breadboard with the two stepper driver boards.",
            },
          ],
        },
        {
          heading: "The problem",
          body: [
            "A star does not hold still. As the sky turns, its altitude and azimuth keep changing, so a pointer has to keep re-aiming.",
            "Star catalogues do not list where to point. They give each star a fixed address on the sky: right ascension (RA), which works like longitude, and declination (Dec), which works like latitude. A pointer on a table needs something else: altitude, the angle up from the horizon, and azimuth, the compass bearing measured from north through east. The code's whole job is to turn the first pair into the second for one place and one moment, over and over.",
          ],
        },
        {
          heading: "Step 1: what time is it",
          body: [
            "The board has no clock, so the sketch reads the date and time it was compiled, shifts that from local time to UTC, and adds the milliseconds since power-on.",
            "Astronomy formulas count time in days since J2000.0, noon on 1 January 2000. The code works out the Julian day number with whole-number arithmetic and keeps the result as two parts, a whole day count and a fraction of a day. On small Arduino boards a double is only 32 bits, and a full Julian date of about 2.46 million would lose the seconds entirely.",
          ],
          code: `// Julian day number from the calendar date, in integers only
long jdn = (1461L * (year + 4716)) / 4 + (306001L * (month + 1)) / 10000 + day + B - 1524;

dayInt  = jdn - 2451546L;        // whole days since J2000.0
dayFrac = hoursUT / 24.0 + 0.5;  // fraction of a day`,
        },
        {
          heading: "Step 2: how far the sky has turned",
          body: [
            "Sidereal time measures the Earth's rotation against the stars instead of the Sun. Greenwich mean sidereal time (GMST) grows by 360.98564736629° a day, a little more than one full turn, which is why stars rise about four minutes earlier each night.",
            "Adding the observer's longitude gives local sidereal time (LST): the right ascension that is crossing overhead right now. The whole turns are dropped before any floating-point maths happens, again to protect precision.",
          ],
          code: `GMST = 280.46061837
     + fmod(0.98564736629 * dayInt, 360)   // whole days: only the remainder matters
     + 360.98564736629 * dayFrac
     + 0.000387933 * T*T - T*T*T / 38710000    // T = centuries since J2000

LST  = (GMST + longitude) mod 360`,
        },
        {
          heading: "Step 3: from star coordinates to a direction",
          body: [
            "The hour angle (HA) is how far the star has moved past the overhead line: local sidereal time minus the star's right ascension. With the hour angle, the star's declination and the observer's latitude, two formulas from spherical trigonometry give altitude and azimuth.",
            "Azimuth uses atan2 so the answer lands in the right quadrant without extra sign checks, and so there is no division by zero when the star is straight overhead. An earlier version used acos and had the east and west sides swapped.",
            "If the altitude comes out negative the star is below the horizon, and the serial log says so.",
          ],
          code: `HA = LST - RA

sin(alt) = sin(Dec)·sin(lat) + cos(Dec)·cos(lat)·cos(HA)

az = atan2( -cos(Dec)·sin(HA),
             sin(Dec)·cos(lat) - cos(Dec)·sin(lat)·cos(HA) )    // 0° = north, 90° = east`,
          images: [
            {
              src: "/projects/star-compass-code.png",
              w: 2400,
              h: 1500,
              dark: true,
              caption: "The conversion function in the sketch.",
            },
          ],
        },
        {
          heading: "Driving the motors",
          body: [
            "Each 28BYJ-48 stepper runs in half-step mode through a ULN2003 driver, at 4,096 half-steps per turn, or about 11.4 steps per degree. One motor takes the altitude, the other the azimuth, and the AccelStepper library ramps them up and down.",
            "The star's position is recomputed once a second. The trigonometry and serial printing are slow on a small board, so they stay out of the main loop, which does nothing but step the motors as often as it can.",
            "Azimuth is kept as a running, unwrapped angle. When the star crosses north and the bearing jumps from 359° to 1°, the code sees a change of 2° and moves 2°, instead of spinning 358° back the long way.",
            "The motors have no encoders, so wherever they sit at power-on is treated as zero. Before switching on, the pointer is set level and facing north.",
          ],
          code: `double d = targetAzimuth - lastAz;
if (d >  180.0) d -= 360.0;
if (d < -180.0) d += 360.0;
azUnwrapped += d;

stepper.moveTo (lround(targetAltitude * STEPS_PER_DEGREE));   // altitude
stepper2.moveTo(lround(azUnwrapped    * STEPS_PER_DEGREE));   // azimuth`,
        },
        {
          heading: "The build",
          body: [
            "The body is three 3D-printed parts designed in SolidWorks. A dome base, 110 mm across, holds the electronics and has a slot in its side for the cable. A turntable sits on top and carries a ring that the second stepper motor mounts in. A small clip holds the pointer on that motor's shaft.",
            "One motor sits inside the base and turns the turntable for azimuth. The other rides on the turntable and tilts the pointer for altitude.",
          ],
          images: [
            {
              src: "/projects/star-compass-parts.png",
              w: 2400,
              h: 896,
              dark: true,
              caption: "The three printed parts.",
            },
          ],
        },
        {
          heading: "Designing the base",
          body: [
            "The base is modelled as a revolved dome with the top opening and the side slot cut out of it.",
          ],
          images: [
            {
              src: "/projects/star-compass-cad.jpg",
              w: 1240,
              h: 940,
              dark: true,
              caption: "The base in SolidWorks.",
            },
          ],
        },
      ],
    },
  },
  {
    slug: "satellite",
    title: "Reducing Satellite Light Pollution",
    tags: ["Research", "Materials"],
    year: "2024 – 2025",
    description:
      "A research paper on darkening low-Earth-orbit satellites with porous amorphous-carbon nanocoatings. I modelled the coating with a Bruggeman effective-medium approximation and the transfer-matrix method, swept porosity and thickness, and found an optimum (p ≈ 0.35, 625 nm) that cuts solar-weighted reflectance by 83% — a predicted ~2-magnitude dimming, more than double SpaceX's Darksat.",
    image: "/projects/satellite-paper-page-4.png",
    tech: [
      "Thin-Film Optics",
      "Transfer-Matrix Method",
      "Bruggeman EMA",
      "Solar-Weighted Reflectance",
    ],
    links: [
      {
        label: "Slides",
        href: "https://docs.google.com/presentation/d/1wdtJhj9f6tqPt9pBmmJJHCmm7EFUkKe78fcJglLYtNc/edit?usp=sharing",
      },
    ],
    gradient: ["#cdb7f3", "#1f1a2e"],
    study: {
      tagline: "Darker satellites, from a coating 625 nm thick.",
      lead: "A research paper modelling porous amorphous-carbon nanocoatings as a way to make low-Earth-orbit satellites reflect less sunlight.",
      stats: [
        {
          value: "83%",
          label: "less solar-weighted reflectance than bare aluminum",
        },
        { value: "1.96", label: "magnitudes dimmer per satellite, predicted" },
        { value: "625 nm", label: "optimal thickness" },
        { value: "0.35", label: "optimal porosity" },
      ],
      sections: [
        {
          heading: "Overview",
          body: [
            "The paper asks whether a thin coating can do what sunshades and dark paint have not: make satellites dim enough to stop spoiling the night sky.",
            "I simulated amorphous-carbon coatings on aluminum across 400–900 nm under the AM1.5G solar spectrum, varied their porosity and thickness, and ranked each design by how much sunlight it reflects.",
          ],
        },
        {
          heading: "The problem",
          body: [
            "The number of active satellites in low Earth orbit has more than doubled since 2019, and Starlink alone is seeking approval for up to 42,000. They reflect sunlight back to Earth.",
            "Modelling for the Vera Rubin Observatory suggests the darkest part of the night sky will become 7.5% brighter over the next decade, and that up to 40% of its images in the first ten years will be compromised by satellite streaks.",
            "Existing fixes fall short. SpaceX's Darksat, with a diffuse black coating, measured about 0.8 magnitudes dimmer; roughly 3 magnitudes are needed to remove streaks from wide-field exposures. Its sunshade design, VisorSat, did better but was discontinued.",
          ],
        },
        {
          heading: "The approach",
          body: [
            "Amorphous carbon absorbs across the visible spectrum, is inert and mechanically robust, outgasses little in vacuum, and can be deposited with standard processes. Making it porous changes its effective refractive index.",
            "The model has three parts. A Bruggeman effective-medium approximation gives the optical constants of the porous film. The transfer-matrix method computes reflectance at each wavelength for the air / coating / aluminum stack. Integrating that against the solar spectrum gives one number per design: solar-weighted reflectance (SWR).",
            "I swept porosity from 0 to 0.9 in steps of 0.05 and thickness from 50 to 2000 nm in steps of 50 nm, and estimated the change in apparent magnitude from the ratio of coated to bare SWR.",
          ],
        },
        {
          heading: "Results",
          body: [
            "Bare aluminum has an SWR of 0.927. Every coating lowers it, and reflectance falls steadily as the film gets thicker instead of oscillating the way an interference coating would.",
          ],
          images: [
            {
              src: "/projects/satellite-fig1.png",
              w: 1588,
              h: 976,
              caption:
                "Fig. 1. Solar-weighted reflectance against coating thickness for five porosities. All curves decay; none oscillate.",
            },
          ],
        },
        {
          heading: "At 150 nm",
          body: [
            "At a thin 150 nm, denser films do best: SWR is 0.389 with no porosity and 0.456 at 0.5. Reflectance dips in the 400–500 nm range and rises toward the near-infrared.",
          ],
          images: [
            {
              src: "/projects/satellite-fig2.png",
              w: 1588,
              h: 976,
              caption: "Fig. 2. Reflectance by wavelength at 150 nm thickness.",
            },
            {
              src: "/projects/satellite-table1.png",
              w: 1136,
              h: 450,
              caption:
                "Table 1. Simulation results at 150 nm for varying porosity.",
            },
          ],
        },
        {
          heading: "The optimum",
          body: [
            "Across the whole sweep, the best design is a porosity of about 0.35 at about 625 nm, with an SWR of 0.157. That is 83% less than bare aluminum, or a predicted 1.96 magnitudes dimmer per satellite.",
          ],
          images: [
            {
              src: "/projects/satellite-fig3.png",
              w: 1712,
              h: 976,
              caption:
                "Fig. 3. SWR across porosity and thickness, with the optimum starred. Green is lower reflectance.",
            },
          ],
        },
        {
          heading: "What it means",
          body: [
            "The coating works as an absorber, not an interference filter. That makes it relatively insensitive to small thickness variations, which loosens manufacturing tolerances.",
            "It suppresses visible light while keeping a substantial share of near-infrared reflectivity, so it disturbs a satellite's thermal balance less than broadband absorbers do.",
            "The predicted 1.96 magnitudes is about 2.5 times Darksat's measured 0.8. It still falls short of the 3-magnitude target, but even at 150 nm the model gives 0.75–0.94 magnitudes, already past Darksat.",
          ],
        },
        {
          heading: "Limits and next steps",
          body: [
            "The model covers only specular reflectance at near-normal incidence, uses approximate optical constants from laboratory films, and does not assess adhesion or durability under thermal cycling and vacuum.",
            "Next would be fabricating the films and measuring them, testing durability under UV, atomic oxygen and thermal cycling, and extending the model to graded-index and multilayer designs.",
          ],
        },
      ],
    },
  },
  {
    slug: "orchestra",
    title: "Musical Robotic Orchestra",
    tags: ["Robotics", "Mechatronics"],
    description:
      "A Wi-Fi-synchronized orchestra of robotic instruments built from scratch at Penn's Engineering Summer Academy — microcontrollers driving solenoids and servos on laser-cut and 3D-printed mechanisms, performing full songs live for a public showcase.",
    year: "2023",
    image: "/projects/orchestra-keyboard.jpg",
    tech: [
      "Microcontrollers",
      "Solenoids & Servos",
      "Wi-Fi Sync",
      "Laser Cutting",
      "3D Printing",
    ],
    links: [
      { label: "Watch: Demons", href: "https://youtu.be/WiZxVXIdiMw" },
      { label: "Watch: We Care a Lot", href: "https://youtu.be/NbZ0bh51bEo" },
    ],
    gradient: ["#f3a7c9", "#2a1a23"],
    study: {
      tagline: "An orchestra of robots, playing live.",
      lead: "A Wi-Fi-synchronized orchestra of robotic instruments, built from scratch at Penn's Engineering Summer Academy.",
      sections: [
        {
          heading: "Overview",
          body: [
            "Microcontrollers drive solenoids and servos on laser-cut and 3D-printed mechanisms, kept in time with each other over Wi-Fi. The orchestra performed full songs live for a public showcase; two of them are below.",
          ],
        },
      ],
    },
  },
];
