import { useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Euler, MathUtils, Quaternion, Raycaster, Vector2, Vector3 } from "three";
import { createRevealUniforms, patchMaterial } from "./revealMaterial";
import { refineMaterial } from "./characterLook";
import { scrollState } from "./scrollState";
import FaceStickers from "./FaceStickers";

const PIVOT_Y = 0.45; // the head turns around the neck, not the base of the bust
const MODEL_TOP = 0.92;
// The character GLB is 1.0 tall; scaled to the height the camera shots were composed for (0.906),
// so framing, scroll shots and the reveal height stay exactly as before.
const MODEL_SCALE = 0.906;
const ENTRANCE_SECONDS = 2.4;

/**
 * Eye limits (radians), measured on the GLB: eyeball r ≈ 0.048, large iris, almond aperture
 * ≈ 0.094 × 0.033. Within this ellipse the iris always stays between the lids.
 */
const EYE = { maxYaw: 0.3, maxUp: 0.12, maxDown: 0.15, vergence: 0.035, lambda: 10 };

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));

/**
 * The bust, rendered with the GLB's own PBR materials (character, eyes, teeth).
 * - head: subtle pointer-follow on a pivot group (independent of the eyes)
 * - eyes: eye_L / eye_R rotate around their own centre toward the pointer (iris + pupil are children)
 * Everything cinematic is done by the camera (CameraRig).
 */
export default function Character({ url, reduced, shadows, mobile, onLoaded, lookRef }) {
  const { scene } = useGLTF(url);
  const pivot = useRef();
  const started = useRef(null);
  const uniforms = useMemo(createRevealUniforms, []);

  // keep the exported materials; only inject the entrance dissolve (+ base fade on the clothing)
  const eyes = useMemo(() => {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      [].concat(o.material).forEach((m) => {
        refineMaterial(m);
        patchMaterial(m, uniforms, { baseFade: m.name === "Clothing" || m.name === "Character" });
      });
      const isBrow = o.name.startsWith("eyebrow");
      // eyes skip shadow reception: the shadow-map edge of the nose otherwise slides across
      // the sclera as the eyes turn
      const isEye = /^(eye|iris|pupil)_/.test(o.name);
      // inner-mouth parts (teeth, gums, mouth interior) never cast shadows onto the lips
      const isMouth = /^(teeth|gums|mouth)_/.test(o.name);
      o.castShadow = shadows && !isBrow && !isEye && !isMouth;
      o.receiveShadow = shadows && !isBrow && !isEye;
    });
    return ["eye_L", "eye_R"]
      .map((name) => scene.getObjectByName(name))
      .filter(Boolean)
      .map((obj) => ({ obj, base: obj.quaternion.clone(), yaw: 0, pitch: 0 }));
  }, [scene, uniforms, shadows]);

  useEffect(() => {
    onLoaded?.();
    scrollState.entrance = reduced ? 1 : 0;
    uniforms.uReveal.value = reduced ? 2.0 : -0.05;
  }, [onLoaded, reduced, uniforms]);

  // scratch objects (no per-frame allocation)
  const tmp = useMemo(
    () => ({
      ray: new Raycaster(),
      ndc: new Vector2(),
      mid: new Vector3(),
      target: new Vector3(),
      local: new Vector3(),
      euler: new Euler(0, 0, 0, "YXZ"),
      q: new Quaternion(),
    }),
    []
  );

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const t = state.clock.elapsedTime;
    if (started.current === null) started.current = t;

    // entrance: dissolve in from the base while the camera settles (see CameraRig)
    if (!reduced && scrollState.entrance < 1) {
      const p = Math.min(1, (t - started.current) / ENTRANCE_SECONDS);
      scrollState.entrance = easeOutCubic(p);
      uniforms.uReveal.value = -0.05 + (MODEL_TOP + 0.3) * easeOutCubic(Math.min(1, p * 1.15));
    }

    // ---- head: subtle, slow pointer follow + idle sway / breathing
    const g = pivot.current;
    if (!g) return;
    const look = reduced ? 0 : lookRef.current;
    const k = 1 - Math.exp(-3.2 * dt);
    const idle = reduced ? 0 : Math.sin(t * 0.35) * 0.025;
    g.rotation.y += (scrollState.pointer.x * 0.22 * look + idle - g.rotation.y) * k;
    g.rotation.x += (-scrollState.pointer.y * 0.1 * look - g.rotation.x) * k;
    g.position.y = PIVOT_Y + (reduced ? 0 : Math.sin(t * 0.8) * 0.0025);

    // ---- eyes: look at the point under the cursor, at the depth of the face
    if (eyes.length !== 2) return;
    const parent = eyes[0].obj.parent;
    parent.updateWorldMatrix(true, false);
    tmp.mid.copy(eyes[0].obj.position).add(eyes[1].obj.position).multiplyScalar(0.5); // parent space

    let yaw = 0;
    let pitch = 0;
    let dist = 2;
    const tracking = !reduced && scrollState.pointer.active && scrollState.entrance > 0.6;
    if (tracking) {
      tmp.ndc.set(scrollState.pointer.x, scrollState.pointer.y);
      tmp.ray.setFromCamera(tmp.ndc, state.camera); // includes the framing view offset
      tmp.target.copy(tmp.mid);
      parent.localToWorld(tmp.target);
      dist = state.camera.position.distanceTo(tmp.target);
      tmp.target.copy(tmp.ray.ray.direction).multiplyScalar(dist).add(tmp.ray.ray.origin);
      tmp.local.copy(tmp.target);
      parent.worldToLocal(tmp.local).sub(tmp.mid);
      // only when the cursor point is in front of the face (camera orbits behind the head later)
      const front = MathUtils.smoothstep(tmp.local.z, 0.05, 0.4);
      if (front > 0) {
        yaw = Math.atan2(tmp.local.x, tmp.local.z) * front;
        pitch = Math.atan2(-tmp.local.y, Math.hypot(tmp.local.x, tmp.local.z)) * front;
        // elliptical clamp, so the pupil can never leave the lids (also at the corners)
        const ny = yaw / EYE.maxYaw;
        const np = pitch / (pitch < 0 ? EYE.maxUp : EYE.maxDown);
        const n = Math.hypot(ny, np);
        if (n > 1) {
          yaw /= n;
          pitch /= n;
        }
      }
    } else if (!reduced) {
      // gentle idle glances when there is no pointer (touch devices, cursor outside the window)
      yaw = Math.sin(t * 0.37) * Math.sin(t * 0.13) * 0.07;
      pitch = Math.sin(t * 0.29 + 1.3) * 0.02;
    }

    for (const e of eyes) {
      // slight, capped convergence — both eyes stay parallel enough to never look cross-eyed
      const verge = tracking
        ? MathUtils.clamp(Math.atan2(tmp.mid.x - e.obj.position.x, dist), -EYE.vergence, EYE.vergence)
        : 0;
      e.yaw = damp(e.yaw, yaw + verge, EYE.lambda, dt);
      e.pitch = damp(e.pitch, pitch, EYE.lambda, dt);
      tmp.euler.set(e.pitch, e.yaw, 0, "YXZ");
      e.obj.quaternion.copy(e.base).multiply(tmp.q.setFromEuler(tmp.euler));
    }
  });

  return (
    <group ref={pivot} position={[0, PIVOT_Y, 0]}>
      <primitive object={scene} position={[0, -PIVOT_Y, 0]} scale={MODEL_SCALE} />
      <FaceStickers scene={scene} reveal={uniforms} mobile={mobile} reduced={reduced} shadows={shadows} />
    </group>
  );
}

Character.propTypes = {
  url: PropTypes.string.isRequired,
  reduced: PropTypes.bool,
  shadows: PropTypes.bool,
  mobile: PropTypes.bool,
  onLoaded: PropTypes.func,
  lookRef: PropTypes.object.isRequired,
};
