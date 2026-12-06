/**
 * Face stickers — the narrative anchors of the scroll story.
 *
 * Single source of truth: artwork (original SVG), placement on the head mesh, and the camera
 * shot (`data-shot` marker) that owns each sticker. Everything else — the 3D decals, the
 * scroll-driven reveal / emphasis and the small badges next to the section text — is derived
 * from this list.
 *
 * Content comes only from the CV (public/images/cv.pdf) and the site data
 * (src/data/resume.js, src/data/works.js).
 *
 * Placement is in GLB model space (head mesh, unscaled): +Y up, +Z = face direction,
 * +X = the character's left (screen right in a front view).
 *   at     approximate point on the skin; the exact surface point is found by a raycast
 *          from `at + dir * 0.25` along `-dir`
 *   dir    projection direction (≈ outward surface normal)
 *   size   sticker width / height (model units; the face is ≈ 0.36 wide)
 *   rot    in-plane rotation (degrees, + = counter-clockwise)
 *   shot   camera shot(s) that own the sticker; the first one present on the page is used
 */

const INK = "#0f172a";
const CREAM = "#fff6e9";
const SKY = "#38bdf8";
const PEACH = "#ffb08a";
const WHITE = "#ffffff";
const FONT = "Arial Black, Arial, Helvetica, sans-serif";

/* die-cut border = the base shape drawn first with a thick white stroke */
const cut = (shape) => `<g fill="${WHITE}" stroke="${WHITE}" stroke-width="14" stroke-linejoin="round">${shape}</g>`;
const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">${body}</svg>`;

const ART = {
  /* identity: monogram */
  az: svg(`
    ${cut(`<rect x="28" y="28" width="144" height="144" rx="34"/>`)}
    <rect x="28" y="28" width="144" height="144" rx="34" fill="${INK}"/>
    <rect x="40" y="40" width="120" height="120" rx="26" fill="none" stroke="${SKY}" stroke-width="3" stroke-dasharray="6 7" opacity=".55"/>
    <text x="100" y="124" text-anchor="middle" font-family="${FONT}" font-size="66" font-weight="900" fill="${WHITE}" letter-spacing="-4">AZ</text>
    <circle cx="146" cy="58" r="9" fill="${SKY}"/>`),

  /* languages (CV): Arabic native, French B2, English A2 */
  lang: svg(`
    ${cut(`<path d="M34 46 q0-18 18-18 h96 q18 0 18 18 v70 q0 18-18 18 h-52 l-30 30 l4-30 h-18 q-18 0-18-18z"/>`)}
    <path d="M34 46 q0-18 18-18 h96 q18 0 18 18 v70 q0 18-18 18 h-52 l-30 30 l4-30 h-18 q-18 0-18-18z" fill="${CREAM}" stroke="${INK}" stroke-width="4"/>
    <text x="100" y="66" text-anchor="middle" font-family="Geeza Pro, Arial, sans-serif" font-size="28" font-weight="700" fill="${INK}">سلام</text>
    <text x="100" y="95" text-anchor="middle" font-family="${FONT}" font-size="20" fill="#e2603b">Bonjour</text>
    <text x="100" y="121" text-anchor="middle" font-family="${FONT}" font-size="20" fill="#0284c7">Hello</text>`),

  /* interest (CV): football */
  football: svg(`
    ${cut(`<circle cx="100" cy="100" r="66"/>`)}
    <circle cx="100" cy="100" r="66" fill="#22c55e"/>
    <circle cx="100" cy="100" r="50" fill="${WHITE}" stroke="${INK}" stroke-width="4"/>
    <polygon points="100,78 121,93 113,118 87,118 79,93" fill="${INK}"/>
    <path d="M100 78 V52 M121 93 L145 85 M113 118 L128 140 M87 118 L72 140 M79 93 L55 85" stroke="${INK}" stroke-width="4"/>
    <path d="M86 51 L100 52 L114 51 M143 72 L145 85 L150 100 M138 132 L128 140 L114 147 M62 132 L72 140 L86 147 M50 100 L55 85 L57 72" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`),

  /* 2020 — Baccalauréat Sciences Physiques */
  atom: svg(`
    ${cut(`<circle cx="100" cy="92" r="64"/><rect x="38" y="132" width="124" height="38" rx="10"/>`)}
    <circle cx="100" cy="92" r="64" fill="${PEACH}"/>
    <g fill="none" stroke="${INK}" stroke-width="5">
      <ellipse cx="100" cy="92" rx="48" ry="17"/>
      <ellipse cx="100" cy="92" rx="48" ry="17" transform="rotate(60 100 92)"/>
      <ellipse cx="100" cy="92" rx="48" ry="17" transform="rotate(-60 100 92)"/>
    </g>
    <circle cx="100" cy="92" r="9" fill="#e2603b"/>
    <circle cx="148" cy="92" r="5" fill="${INK}"/>
    <rect x="38" y="132" width="124" height="38" rx="10" fill="${INK}"/>
    <text x="100" y="159" text-anchor="middle" font-family="${FONT}" font-size="22" fill="${CREAM}">BAC 2020</text>`),

  /* 2022–2025 — Diplôme / Bachelor en Génie Informatique */
  grad: svg(`
    ${cut(`<rect x="24" y="30" width="152" height="140" rx="30"/>`)}
    <rect x="24" y="30" width="152" height="140" rx="30" fill="${SKY}"/>
    <polygon points="100,46 160,72 100,98 40,72" fill="${INK}"/>
    <path d="M66 84 v22 q34 18 68 0 v-22 l-34 15z" fill="${INK}"/>
    <path d="M152 76 v30" stroke="#facc15" stroke-width="4"/>
    <circle cx="152" cy="110" r="6" fill="#facc15"/>
    <text x="100" y="138" text-anchor="middle" font-family="${FONT}" font-size="19" fill="${INK}">GÉNIE INFO</text>
    <text x="100" y="159" text-anchor="middle" font-family="${FONT}" font-size="15" fill="${WHITE}">2022 – 2025</text>`),

  /* 2023 — ATM system (C) + "24 hours" news site (HTML & CSS) */
  atm: svg(`
    ${cut(`<rect x="22" y="46" width="156" height="104" rx="16"/><circle cx="160" cy="52" r="26"/>`)}
    <rect x="22" y="46" width="156" height="104" rx="16" fill="#0f766e"/>
    <rect x="22" y="70" width="156" height="16" fill="${INK}" opacity=".8"/>
    <rect x="38" y="98" width="30" height="22" rx="4" fill="#facc15"/>
    <path d="M38 109 h30 M53 98 v22" stroke="#a16207" stroke-width="2"/>
    <text x="38" y="141" font-family="${FONT}" font-size="12" fill="${CREAM}" letter-spacing="2">•••• 2023</text>
    <text x="164" y="132" text-anchor="end" font-family="${FONT}" font-size="30" fill="${CREAM}">ATM</text>
    <circle cx="160" cy="52" r="26" fill="#e2603b"/>
    <text x="160" y="60" text-anchor="middle" font-family="${FONT}" font-size="20" fill="${WHITE}">24h</text>`),

  /* 2024 — Password Manager (Java) */
  lock: svg(`
    ${cut(`<path d="M64 88 v-20 a36 36 0 0 1 72 0 v20"/><rect x="44" y="84" width="112" height="90" rx="18"/>`)}
    <path d="M64 88 v-20 a36 36 0 0 1 72 0 v20" fill="none" stroke="#94a3b8" stroke-width="14"/>
    <rect x="44" y="84" width="112" height="90" rx="18" fill="#facc15"/>
    <circle cx="100" cy="118" r="11" fill="${INK}"/>
    <rect x="95" y="122" width="10" height="22" rx="4" fill="${INK}"/>
    <text x="100" y="166" text-anchor="middle" font-family="${FONT}" font-size="16" fill="${INK}" letter-spacing="3">****</text>`),

  /* 2024 — CABDTR, dental practice software (VB.NET) */
  tooth: svg(`
    ${cut(`<circle cx="100" cy="100" r="68"/>`)}
    <circle cx="100" cy="100" r="68" fill="#bae6fd"/>
    <path d="M70 62 q15-12 30 0 q15-12 30 0 q14 14 6 40 q-6 18-8 40 q-3 14-11 0 l-8-22 q-4-8-9 0 l-8 22 q-8 14-11 0 q-2-22-8-40 q-8-26 7-40z"
      fill="${WHITE}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M140 52 l4 10 l10 4 l-10 4 l-4 10 l-4-10 l-10-4 l10-4z" fill="${SKY}"/>
    <text x="100" y="160" text-anchor="middle" font-family="${FONT}" font-size="15" fill="${INK}">CABDTR</text>`),

  /* 2024 — Edutasker, educational task management (PHP) */
  tasks: svg(`
    ${cut(`<rect x="40" y="30" width="120" height="146" rx="16"/>`)}
    <rect x="40" y="30" width="120" height="146" rx="16" fill="#c2410c"/>
    <rect x="52" y="46" width="96" height="120" rx="8" fill="${CREAM}"/>
    <rect x="76" y="22" width="48" height="20" rx="8" fill="${INK}"/>
    <g stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M62 72 l7 7 l13-14" stroke="#16a34a"/>
      <path d="M62 104 l7 7 l13-14" stroke="#16a34a"/>
      <path d="M62 136 l7 7 l13-14" stroke="#16a34a"/>
    </g>
    <g stroke="${INK}" stroke-width="6" stroke-linecap="round" opacity=".75">
      <path d="M92 74 h44 M92 106 h36 M92 138 h40"/>
    </g>`),

  /* today — Développeur Full Stack */
  fullstack: svg(`
    ${cut(`<rect x="18" y="40" width="164" height="120" rx="26"/>`)}
    <rect x="18" y="40" width="164" height="120" rx="26" fill="${INK}"/>
    <g transform="translate(58 98)">
      <polygon points="0,18 30,30 0,42 -30,30" fill="${PEACH}"/>
      <polygon points="0,0 30,12 0,24 -30,12" fill="${SKY}"/>
      <polygon points="0,-18 30,-6 0,6 -30,-6" fill="${CREAM}"/>
    </g>
    <text x="134" y="94" text-anchor="middle" font-family="${FONT}" font-size="25" fill="${WHITE}">FULL</text>
    <text x="134" y="122" text-anchor="middle" font-family="${FONT}" font-size="25" fill="${SKY}">STACK</text>
    <text x="134" y="144" text-anchor="middle" font-family="${FONT}" font-size="12" fill="${PEACH}" letter-spacing="2">{ DEV }</text>`),

  /* skills — languages from the CV */
  code: svg(`
    ${cut(`<rect x="22" y="38" width="156" height="124" rx="18"/>`)}
    <rect x="22" y="38" width="156" height="124" rx="18" fill="#111827"/>
    <rect x="22" y="38" width="156" height="28" rx="18" fill="#334155"/>
    <rect x="22" y="56" width="156" height="10" fill="#334155"/>
    <circle cx="42" cy="52" r="5" fill="#f87171"/><circle cx="58" cy="52" r="5" fill="#facc15"/><circle cx="74" cy="52" r="5" fill="#4ade80"/>
    <text x="100" y="114" text-anchor="middle" font-family="${FONT}" font-size="40" fill="#4ade80">&lt;/&gt;</text>
    <text x="100" y="146" text-anchor="middle" font-family="${FONT}" font-size="13" fill="${CREAM}" letter-spacing="1">C · JAVA · PHP</text>`),

  /* works — 12 projects on the site */
  rocket: svg(`
    ${cut(`<path d="M100 18 q34 30 30 86 l16 24 v22 l-24-12 h-44 l-24 12 v-22 l16-24 q-4-56 30-86z"/><rect x="34" y="150" width="132" height="34" rx="10"/>`)}
    <path d="M86 138 q14 30 28 0z" fill="#f97316"/>
    <path d="M70 104 l-16 24 v22 l24-12z M130 104 l16 24 v22 l-24-12z" fill="#e2603b"/>
    <path d="M100 18 q34 30 30 86 l-6 34 h-48 l-6-34 q-4-56 30-86z" fill="${CREAM}" stroke="${INK}" stroke-width="4"/>
    <circle cx="100" cy="78" r="15" fill="${SKY}" stroke="${INK}" stroke-width="4"/>
    <rect x="34" y="150" width="132" height="34" rx="10" fill="${INK}"/>
    <text x="100" y="174" text-anchor="middle" font-family="${FONT}" font-size="17" fill="${CREAM}">12 PROJETS</text>`),
};

export const STICKERS = [
  { id: "az", label: "Ayoub Zokri", shot: ["hero"], at: [-0.168, 0.762, 0.12], dir: [-0.62, 0.12, 0.78], size: 0.070, rot: 8 },
  { id: "lang", label: "Arabe · Français · Anglais", shot: ["about"], at: [0.168, 0.772, 0.12], dir: [0.62, 0.12, 0.78], size: 0.084, rot: -8 },
  { id: "football", label: "Football", shot: ["about"], at: [0.075, 0.858, 0.2], dir: [0.22, 0.45, 0.87], size: 0.059, rot: 12 },
  { id: "atom", label: "Bac Sciences Physiques", shot: ["resume-0"], at: [-0.135, 0.598, 0.2], dir: [-0.55, -0.05, 0.83], size: 0.078, rot: -7 },
  { id: "grad", label: "Génie Informatique", shot: ["resume-1"], at: [-0.04, 0.815, 0.22], dir: [-0.1, 0.3, 0.95], size: 0.089, rot: -5 },
  { id: "atm", label: "ATM · 24 hours", shot: ["resume-2"], at: [0.136, 0.598, 0.2], dir: [0.55, -0.05, 0.83], size: 0.081, rot: 9 },
  { id: "lock", label: "Password Manager", shot: ["resume-3"], at: [0.18, 0.392, -0.075], dir: [1, -0.2, -0.1], size: 0.062, rot: 10 },
  { id: "tooth", label: "CABDTR", shot: ["resume-3"], at: [0.19, 0.452, -0.02], dir: [1, -0.15, 0.1], size: 0.059, rot: -6 },
  { id: "tasks", label: "Edutasker", shot: ["resume-3"], at: [0.19, 0.47, -0.115], dir: [1, -0.1, -0.25], size: 0.062, rot: -12 },
  { id: "fullstack", label: "Développeur Full Stack", shot: ["resume-4"], at: [0.135, 0.2, 0.22], dir: [0.3, 0.05, 0.95], size: 0.135, rot: -6 },
  { id: "code", label: "C · Java · PHP", shot: ["skills"], at: [-0.2, 0.5, -0.07], dir: [-1, -0.05, -0.1], size: 0.084, rot: 6 },
  { id: "rocket", label: "12 projets", shot: ["works-turn", "works-in"], at: [0.04, 0.4, -0.2], dir: [0.2, 0, -1], size: 0.095, rot: -8 },
];

export const stickerSvg = (id) => ART[id];
export const stickerUrl = (id) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ART[id])}`;
/** Stickers owned by a shot (for the badges next to the text). */
export const stickersForShot = (shot) => STICKERS.filter((s) => s.shot.includes(shot));
