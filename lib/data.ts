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
    { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/xiyun-hu/" },
  ],
};

// who I've worked with or built projects for — the scrolling strip on the
// home page. Add or reorder freely.
//   what  — a few words on what the work was (shown next to the name)
//   icon  — a logo from the simple-icons package, by its export name
//   logo  — or your own file in public/logos/ (SVG or transparent PNG)
// Logos are drawn in plain white. With neither, only the name is shown.
export type Place = { name: string; what: string; icon?: string; logo?: string };

export const placesNote = "Places I've done research, programs and brand work with";

export const places: Place[] = [
  { name: "Harvard & NASA", what: "research paper", icon: "siNasa" },
  { name: "United Nations", what: "Starry Night initiative", icon: "siUnitednations" },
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
};

export type ArtCategory = { id: string; label: string; items: ArtPiece[] };

// the art shown on /art — one chocolate per piece (see lib/chocolates.ts)
export const artGallery: ArtCategory[] = [
  {
    id: "art-drawings",
    label: "Drawings & Digital",
    items: [
      { title: "Heart Study", medium: "graphite", image: "/art/heart-study.jpg", w: 662, h: 800 },
      { title: "Sailor Moon", medium: "colored pencil", image: "/art/sailor-moon.jpg", w: 646, h: 746 },
      { title: "Reversible Octopi", medium: "colored pencil", image: "/art/octopus-plushies.jpg", w: 420, h: 436 },
      { title: "Handsome Squidward", medium: "digital", image: "/art/handsome-squidward.jpg", w: 494, h: 512 },
      { title: "Apron", medium: "digital", image: "/art/apron-illustration.jpg", w: 1600, h: 1118 },
    ],
  },
  {
    id: "art-sculpture",
    label: "Sculpture & Craft",
    items: [
      { title: "Hummingbird", medium: "papier-mache", image: "/art/hummingbird.jpg", w: 556, h: 484 },
      { title: "Starry Night", medium: "clay relief", image: "/art/starry-night-relief.jpg", w: 674, h: 642 },
      { title: "Koi", medium: "relief print block", image: "/art/koi-print.jpg", w: 674, h: 642 },
      { title: "Blossom Dragon", medium: "origami & clay", image: "/art/origami-dragon.jpg", w: 674, h: 880 },
      { title: "Paper Bouquets", medium: "origami", image: "/art/paper-bouquets.jpg", w: 268, h: 440 },
      { title: "Lantern", medium: "assemblage", image: "/art/lantern.jpg", w: 652, h: 820 },
    ],
  },
  {
    id: "art-builds",
    label: "3D & Game Builds",
    items: [
      { title: "Student of Swamp U", medium: "3D print, painted", image: "/art/figurine-painted.jpg", w: 1179, h: 1548 },
      { title: "Student of Swamp U — sculpt", medium: "Blender", image: "/art/figurine-sculpt.jpg", w: 1179, h: 1440 },
      { title: "Mansion Build", medium: "Bloxburg", image: "/art/bloxburg-mansion.jpg", w: 1402, h: 384 },
      { title: "Commission 01", medium: "Roblox Studio", image: "/art/roblox-commission.jpg", w: 1600, h: 789 },
    ],
  },
  {
    id: "art-design",
    label: "Design",
    items: [
      { title: "bearly — hero", medium: "web design", image: "/art/bearly-hero.jpg", w: 1600, h: 782 },
      { title: "bearly — collection", medium: "web design", image: "/art/bearly-collection.jpg", w: 1600, h: 821 },
    ],
  },
  {
    id: "art-odds",
    label: "Odds & Ends",
    items: [
      { title: "Turtle Bread", medium: "bread", image: "/art/turtle-bread.jpg", w: 678, h: 800 },
      { title: "Blossom Set", medium: "nail art", image: "/art/nail-art.jpg", w: 1179, h: 972 },
      { title: "Foxtail", medium: "photo", image: "/art/foxtail.jpg", w: 400, h: 392 },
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
export type StudyImage = { src?: string; caption?: string };
export type Study = {
  /** one line laid over the cover image */
  tagline: string;
  /** a sentence or two under the cover */
  lead: string;
  stats?: { value: string; label: string }[];
  sections: { heading: string; body: string[]; images?: StudyImage[] }[];
};

export const projects: Project[] = [
  {
    slug: "pixi",
    title: "Pixi — Composition-Matching Drone",
    tags: ["Computer Vision", "Drones"],
    description:
      "Hand it a reference photo — a Pinterest shot — and it works out where the camera stood. MoveNet pose estimation feeds a multi-hypothesis PnP solve against 3D body and head templates, recovering the camera's azimuth, elevation, distance, and framing. A live matcher then runs the same pipeline on the camera feed and issues drone directives — orbit, ascend, move closer — plus coaching for the subject, auto-capturing the moment the composition locks.",
    year: "2026",
    image: "/projects/pixi-code.png",
    tech: ["Python", "OpenCV", "ONNX Runtime", "MoveNet", "PnP Pose Estimation", "MAVSDK-ready"],
    source: "https://github.com/xiyunh/pixi",
    gradient: ["#cdb7f3", "#1f1a2e"],
    study: {
      tagline: "Show it a photo. It finds where the camera stood.",
      lead: "Pixi takes a reference photo, works out where the camera was, then guides a drone and its subject until the live shot matches.",
      sections: [
        {
          heading: "Overview",
          body: [
            "Hand it a reference photo — a Pinterest shot — and it works out where the camera stood. A live matcher then runs the same pipeline on the camera feed until the composition locks.",
          ],
          images: [{}],
        },
        {
          heading: "The problem",
          body: [
            "A reference photo shows the result, not how it was taken. Recreating it means knowing the camera's azimuth, elevation, distance, and framing relative to the subject.",
          ],
        },
        {
          heading: "The approach",
          body: [
            "MoveNet pose estimation feeds a multi-hypothesis PnP solve against 3D body and head templates, recovering the camera's azimuth, elevation, distance, and framing.",
          ],
          images: [{}, {}],
        },
        {
          heading: "Live matching",
          body: [
            "The matcher runs the same pipeline on the camera feed and issues drone directives — orbit, ascend, move closer — plus coaching for the subject. It auto-captures the moment the composition locks.",
          ],
          images: [{}],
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
          body: ["Propulsion work for Rocket Project UCLA, analysing how engine performance changes across the design space."],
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
          body: ["The models and plots were used to tighten constraints on nozzle geometry, injector flow rate, and materials."],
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
        { value: "3", label: "seeds ensembled" },
      ],
      sections: [
        {
          heading: "Overview",
          body: ["Two classifiers built from the ground up: one for music genres, one for handwritten digits."],
        },
        {
          heading: "Music genre",
          body: [
            "A CNN reads mel-spectrograms of 3-second audio clips to name one of ten genres.",
            "Ensembling three seeds lifted test accuracy from 80.5% to 86% per track.",
          ],
          images: [{}, {}],
        },
        {
          heading: "Handwriting",
          body: ["A PyTorch digit recognizer trained on MNIST reaches 96.89% test accuracy."],
          images: [{}],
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
    image: "/projects/star-compass-code.png",
    tech: ["Arduino", "C++", "AccelStepper", "28BYJ-48 Steppers", "Spherical Astronomy"],
    source: "https://github.com/xiyunh/starcompass",
    gradient: ["#a9c3f0", "#151b2b"],
    study: {
      tagline: "An arrow that stays on a star as the sky turns.",
      lead: "A two-axis pointer that aims at a chosen star and keeps it there, with the astronomy written from scratch on an Arduino.",
      stats: [
        { value: "2", label: "axes" },
        { value: "1 s", label: "between re-aims" },
      ],
      sections: [
        {
          heading: "Overview",
          body: ["A two-axis pointer that aims an arrow at a chosen star and keeps it there as the sky turns."],
          images: [{}],
        },
        {
          heading: "The problem",
          body: ["A star does not hold still. As the sky turns, its altitude and azimuth keep changing, so a pointer has to keep re-aiming."],
        },
        {
          heading: "The approach",
          body: [
            "An Arduino converts the star's RA/Dec to altitude and azimuth from local sidereal time. The J2000 day count, GMST, and the alt-az transform are written from scratch.",
          ],
          images: [{}],
        },
        {
          heading: "Motion",
          body: ["Two stepper motors drive the pointer, re-aiming every second and unwrapping azimuth so it never spins the long way around north."],
          images: [{}, {}],
        },
      ],
    },
  },
  {
    slug: "drone",
    title: "Autonomous Drone",
    tags: ["Robotics", "Autonomy"],
    year: "2025",
    description:
      "A custom quadcopter built to find an object, fly to it, and pick it up on its own — a 3D-printed frame designed in Fusion 360 around a Pixhawk flight controller, with a camera and a servo-driven grabber positioned in its field of view.",
    image: "/projects/drone-flight.jpg",
    tech: ["Pixhawk", "Fusion 360", "3D Printing", "FlySky RC", "Brushless Motors & ESCs"],
    gradient: ["#cdb7f3", "#1f1a2e"],
    study: {
      tagline: "Find it, fly to it, pick it up.",
      lead: "A custom quadcopter built to find an object, fly to it, and pick it up on its own.",
      sections: [
        {
          heading: "Overview",
          body: ["A custom quadcopter built to find an object, fly to it, and pick it up on its own."],
          images: [{}],
        },
        {
          heading: "The build",
          body: ["The frame is 3D-printed, designed in Fusion 360 around a Pixhawk flight controller."],
          images: [{}, {}],
        },
        {
          heading: "Seeing and grabbing",
          body: ["A camera looks for the object, and a servo-driven grabber is positioned in its field of view."],
          images: [{}],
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
    tech: ["Thin-Film Optics", "Transfer-Matrix Method", "Bruggeman EMA", "Solar-Weighted Reflectance"],
    links: [
      {
        label: "Slides",
        href: "https://docs.google.com/presentation/d/1wdtJhj9f6tqPt9pBmmJJHCmm7EFUkKe78fcJglLYtNc/edit?usp=sharing",
      },
    ],
    gradient: ["#cdb7f3", "#1f1a2e"],
    study: {
      tagline: "Darker satellites, from a coating 625 nm thick.",
      lead: "A research paper on darkening low-Earth-orbit satellites with porous amorphous-carbon nanocoatings.",
      stats: [
        { value: "83%", label: "less solar-weighted reflectance" },
        { value: "~2", label: "magnitudes dimmer, predicted" },
        { value: "625 nm", label: "optimal thickness" },
        { value: "0.35", label: "optimal porosity" },
      ],
      sections: [
        {
          heading: "Overview",
          body: ["A research paper on darkening low-Earth-orbit satellites with porous amorphous-carbon nanocoatings."],
          images: [{}],
        },
        {
          heading: "The approach",
          body: [
            "I modelled the coating with a Bruggeman effective-medium approximation and the transfer-matrix method, then swept porosity and thickness.",
          ],
          images: [{}, {}],
        },
        {
          heading: "Results",
          body: [
            "The sweep found an optimum at p ≈ 0.35 and 625 nm that cuts solar-weighted reflectance by 83%.",
            "That is a predicted dimming of about 2 magnitudes, more than double SpaceX's Darksat.",
          ],
          images: [{}],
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
    tech: ["Microcontrollers", "Solenoids & Servos", "Wi-Fi Sync", "Laser Cutting", "3D Printing"],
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
          body: ["A Wi-Fi-synchronized orchestra of robotic instruments built from scratch at Penn's Engineering Summer Academy."],
          images: [{}],
        },
        {
          heading: "The build",
          body: ["Microcontrollers drive solenoids and servos on laser-cut and 3D-printed mechanisms, kept in time with each other over Wi-Fi."],
          images: [{}, {}],
        },
        {
          heading: "The performance",
          body: ["The orchestra performed full songs live for a public showcase. Two of them are below."],
        },
      ],
    },
  },
  {
    slug: "blender",
    title: "Blender Creation",
    tags: ["3D", "Blender"],
    year: "2022",
    description:
      "An ornate, lamp-lit European street built entirely in Blender — façades, stonework, ironwork, and climbing ivy — then brought into Roblox Studio to walk through in real time with emissive lighting and volumetric haze.",
    image: "/projects/blender-street-3.png",
    tech: ["Blender", "Roblox Studio", "PBR Materials"],
    gradient: ["#f6bcd6", "#2c1a24"],
    study: {
      tagline: "A lamp-lit street you can walk through.",
      lead: "An ornate European street built entirely in Blender, then brought into Roblox Studio to explore in real time.",
      sections: [
        {
          heading: "Overview",
          body: ["An ornate, lamp-lit European street built entirely in Blender and walked through in real time in Roblox Studio."],
          images: [{}],
        },
        {
          heading: "The build",
          body: ["Everything is modelled in Blender: façades, stonework, ironwork, and climbing ivy."],
          images: [{}, {}],
        },
        {
          heading: "In real time",
          body: ["The street was brought into Roblox Studio to walk through, with emissive lighting and volumetric haze."],
          images: [{}],
        },
      ],
    },
  },
];
