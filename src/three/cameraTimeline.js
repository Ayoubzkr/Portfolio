/**
 * Reusable scroll → camera timeline.
 *
 * A shot is an orbit description around a focus point (no baked camera animation needed):
 *   target [x,y,z]  focus point (model space, metres-ish, +Z = face direction)
 *   yaw             orbit angle around Y (0 = front, + = toward the character's left / screen right)
 *   pitch           elevation angle
 *   dist            camera distance to target
 *   fov             vertical field of view (deg)
 *   sx, sy          framing offset as a fraction of the viewport (+sx: subject right, +sy: subject up)
 *   look            pointer-follow strength 0..1
 *
 * Shots are interpolated in this parameter space, so the camera travels along an orbit
 * around the character instead of cutting straight through it.
 */
export const SHOT_KEYS = ["yaw", "pitch", "dist", "fov", "sx", "sy", "look"];

export function createPose() {
  return { target: [0, 0.55, 0], yaw: 0, pitch: 0, dist: 1.6, fov: 28, sx: 0, sy: 0, look: 1 };
}

export function copyPose(out, p) {
  out.target[0] = p.target[0];
  out.target[1] = p.target[1];
  out.target[2] = p.target[2];
  for (const k of SHOT_KEYS) out[k] = p[k] ?? out[k];
  return out;
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Ease with a short "hold" at both ends so each shot rests while its content is read. */
const easeHold = (t, hold = 0.12) => {
  const x = clamp01((t - hold) / (1 - 2 * hold));
  return x * x * x * (x * (x * 6 - 15) + 10); // smootherstep
};

function lerpPose(out, a, b, t) {
  for (let i = 0; i < 3; i++) out.target[i] = a.target[i] + (b.target[i] - a.target[i]) * t;
  for (const k of SHOT_KEYS) {
    const av = a[k] ?? 0;
    const bv = b[k] ?? av;
    out[k] = av + (bv - av) * t;
  }
  return out;
}

/**
 * Sample the timeline at scroll position y.
 * @param {{name:string,y:number}[]} markers  measured DOM markers, ascending y
 * @param {Record<string,object>} shots       shot definitions by name
 */
export function sampleTimeline(out, markers, shots, y) {
  const list = markers.filter((m) => shots[m.name]);
  if (!list.length) return out;
  if (y <= list[0].y) return copyPose(out, shots[list[0].name]);
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i];
    const b = list[i + 1];
    if (y < b.y) {
      return lerpPose(out, shots[a.name], shots[b.name], easeHold((y - a.y) / (b.y - a.y)));
    }
  }
  return copyPose(out, shots[list[list.length - 1].name]);
}

/** Frame-rate independent exponential damping of every pose parameter. */
export function dampPose(cur, target, lambda, dt) {
  const k = 1 - Math.exp(-lambda * dt);
  for (let i = 0; i < 3; i++) cur.target[i] += (target.target[i] - cur.target[i]) * k;
  for (const key of SHOT_KEYS) cur[key] += (target[key] - cur[key]) * k;
  return cur;
}
