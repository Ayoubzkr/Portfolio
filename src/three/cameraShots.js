/**
 * Camera shots, keyed by the `data-shot` names used in the page.
 * Model space: base at y=0, top of hair ~0.91, face toward +Z,
 * eye centres ≈ (±0.086, 0.615, 0.165), nose tip ≈ (0, 0.54, 0.30).
 */
const desktop = {
  // Hero: chest-up portrait, subject on the right of the headline
  hero: { target: [0, 0.58, 0], yaw: -0.12, pitch: 0.04, dist: 2.75, fov: 28, sx: 0.2, sy: 0.0, look: 1 },
  // About: slight pull back and turn
  about: { target: [0, 0.55, 0], yaw: 0.42, pitch: 0.06, dist: 2.9, fov: 28, sx: 0.22, sy: 0.02, look: 0.6 },
  // Parcours: the camera explores the face, text column on the right → subject left
  "resume-intro": { target: [0, 0.56, 0], yaw: -0.25, pitch: 0.04, dist: 1.7, fov: 28, sx: -0.2, sy: 0, look: 0.45 },
  "resume-0": { target: [-0.04, 0.6, 0.1], yaw: -0.78, pitch: 0.03, dist: 1.02, fov: 26, sx: -0.24, sy: 0, look: 0.3 },
  "resume-1": { target: [0.0, 0.66, 0.16], yaw: -0.22, pitch: 0.08, dist: 0.86, fov: 24, sx: -0.24, sy: 0, look: 0.25 },
  "resume-2": { target: [0.05, 0.57, 0.1], yaw: 0.72, pitch: -0.02, dist: 0.98, fov: 26, sx: -0.24, sy: 0, look: 0.25 },
  "resume-3": { target: [0.1, 0.5, -0.02], yaw: 1.28, pitch: -0.22, dist: 0.98, fov: 27, sx: -0.24, sy: 0.02, look: 0.25 },
  "resume-4": { target: [0, 0.5, 0], yaw: -0.12, pitch: 0.05, dist: 2.1, fov: 28, sx: -0.22, sy: 0, look: 0.5 },
  // Compétences: left profile, subject right of the skills panel
  skills: { target: [0, 0.58, 0], yaw: -1.5, pitch: 0.05, dist: 1.55, fov: 28, sx: 0.26, sy: 0, look: 0.35 },
  // Réalisations: orbit behind the head, then back to the front as the panels slide in
  "works-in": { target: [0, 0.62, 0], yaw: -2.95, pitch: 0.14, dist: 1.75, fov: 28, sx: 0.0, sy: 0, look: 0.2 },
  "works-turn": { target: [0, 0.58, 0], yaw: -4.6, pitch: 0.06, dist: 1.6, fov: 28, sx: -0.18, sy: 0, look: 0.3 },
  "works-end": { target: [0, 0.55, 0], yaw: -6.1, pitch: 0.04, dist: 1.8, fov: 28, sx: -0.34, sy: 0, look: 0.4 },
};

/** Mobile: wider lens, a bit further, subject centred and lifted above the text cards. */
function toMobile(shot) {
  return {
    ...shot,
    fov: shot.fov * 1.28,
    dist: shot.dist * 1.2,
    sx: 0,
    sy: shot.sy + 0.14,
    look: 0,
  };
}

const mobile = Object.fromEntries(Object.entries(desktop).map(([k, v]) => [k, toMobile(v)]));
mobile.hero = { ...mobile.hero, dist: 2.7, sy: 0.24 };
// the skills panel is tall on phones: lift the profile so the "code" sticker below the ear stays clear
mobile.skills = { ...mobile.skills, sy: 0.3, dist: mobile.skills.dist * 1.08 };
// résumé cards sit in the lower half on phones: keep each sticker close-up in the upper half
for (const k of ["resume-0", "resume-1", "resume-2", "resume-3"]) mobile[k] = { ...mobile[k], sy: mobile[k].sy + 0.1 };

export const cameraShots = { desktop, mobile };
