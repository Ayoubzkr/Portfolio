import { useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import { useFrame } from "@react-three/fiber";
import {
  CanvasTexture,
  Euler,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Raycaster,
  SRGBColorSpace,
  Vector3,
} from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { STICKERS, stickerUrl } from "./stickers";
import { patchMaterial } from "./revealMaterial";
import { scrollState } from "./scrollState";

/**
 * Die-cut stickers stuck on the face (decals projected onto the head mesh, so they follow the
 * skin curvature and move with the head). Their visibility is driven by the same scroll markers
 * as the camera:
 *   - a sticker "lands" while the camera travels to its shot (scale-in + slight twist),
 *   - it is emphasised while its section is being read (bigger, brighter, a glint),
 *   - it stays on afterwards, slightly dimmed — the face collects the journey,
 *   - scrolling back peels it off again (everything is a pure function of scroll position).
 */

const UP = new Vector3(0, 1, 0);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));
const PAD = 1.12; // decal footprint vs sticker size (room for the emphasis scale-up)

function makeTexture(id, size, anisotropy) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = anisotropy;
  const img = new Image();
  img.onload = () => {
    const ctx = canvas.getContext("2d");
    const m = size * 0.05;
    // soft contact shadow under the die-cut edge: reads as a physical sticker on the skin
    ctx.shadowColor = "rgba(40, 20, 10, 0.38)";
    ctx.shadowBlur = size * 0.022;
    ctx.shadowOffsetY = size * 0.008;
    ctx.drawImage(img, m, m, size - 2 * m, size - 2 * m);
    tex.needsUpdate = true;
  };
  img.src = stickerUrl(id);
  return tex;
}

function makeMaterial(map, reveal) {
  const m = new MeshStandardMaterial({
    map,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    roughness: 0.42, // satin vinyl
    metalness: 0,
  });
  const u = { uShow: { value: 0 }, uActive: { value: 0 }, uTwist: { value: 0 }, uTime: { value: 0 } };
  m.userData.sticker = u;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uShow; uniform float uActive; uniform float uTwist; uniform float uTime;"
      )
      .replace(
        "#include <map_fragment>",
        `{
  // scale / twist the artwork inside the decal footprint (the decal itself never leaves the skin)
  float s = (0.55 + 0.45 * uShow + 0.07 * uActive) / ${PAD.toFixed(3)};
  vec2 p = vMapUv - 0.5;
  float c = cos(uTwist), sn = sin(uTwist);
  p = mat2(c, -sn, sn, c) * p / s + 0.5;
  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) discard;
  vec4 texel = texture2D(map, p);
  diffuseColor *= texel;
  diffuseColor.a *= uShow;
  if (diffuseColor.a < 0.01) discard;
  // collected-but-not-current stickers sit back a little
  diffuseColor.rgb *= mix(0.8, 1.0, uActive);
  vStickerUv = p;
}`
      )
      .replace("#include <common>", "#include <common>\nvec2 vStickerUv;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
{ // glint sweeping across the active sticker
  float ph = fract(uTime * 0.22) * 2.6 - 0.8;
  float band = 1.0 - smoothstep(0.0, 0.09, abs(vStickerUv.x + vStickerUv.y * 0.6 - ph));
  totalEmissiveRadiance += vec3(band * 0.22 * uActive) * diffuseColor.a;
}`
      );
  };
  m.customProgramCacheKey = () => "face-sticker";
  // the entrance dissolve shared with the character (chains the onBeforeCompile above)
  patchMaterial(m, reveal);
  return m;
}

/** Find the skin point + normal under `at` (raycast along -dir) and project a decal there. */
function buildDecal(probe, ray, def, material) {
  const dir = new Vector3(...def.dir).normalize();
  const origin = new Vector3(...def.at).addScaledVector(dir, 0.25);
  ray.set(origin, dir.clone().negate());
  ray.far = 0.6;
  const hit = ray.intersectObject(probe, false)[0];
  if (!hit) return null;
  const n = hit.face.normal.clone().lerp(dir, 0.5).normalize(); // averaged: smoother on bumpy skin
  const x = new Vector3().crossVectors(UP, n);
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
  x.normalize();
  const y = new Vector3().crossVectors(n, x);
  const basis = new Matrix4().makeBasis(x, y, n);
  basis.multiply(new Matrix4().makeRotationZ((def.rot * Math.PI) / 180));
  const euler = new Euler().setFromRotationMatrix(basis);
  const s = def.size * PAD;
  const geo = new DecalGeometry(probe, hit.point, euler, new Vector3(s, s, Math.max(0.045, def.size)));
  if (!geo.attributes.position.count) return null;
  // lift a hair off the skin (with polygonOffset: no z-fighting at grazing angles)
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(i, pos.getX(i) + nor.getX(i) * 0.0005, pos.getY(i) + nor.getY(i) * 0.0005, pos.getZ(i) + nor.getZ(i) * 0.0005);
  }
  pos.needsUpdate = true;
  geo.computeBoundingSphere();
  const mesh = new Mesh(geo, material);
  mesh.name = `sticker_${def.id}`;
  mesh.renderOrder = 2;
  return mesh;
}

/** Float position on the marker list: i + progress toward marker i+1. */
function timelineIndex(markers, y) {
  if (!markers.length) return 0;
  if (y <= markers[0].y) return 0;
  for (let i = 0; i < markers.length - 1; i++) {
    const a = markers[i].y;
    const b = markers[i + 1].y;
    if (y < b) return i + (y - a) / (b - a);
  }
  return markers.length - 1;
}

export default function FaceStickers({ scene, reveal, mobile, reduced, shadows }) {
  const stickers = useMemo(() => {
    const head = scene.getObjectByName("head");
    if (!head?.isMesh) return [];
    // probe = the head geometry in its own space, so decals come out in head-local coordinates
    const probe = new Mesh(head.geometry);
    probe.updateMatrixWorld(true);
    const ray = new Raycaster();
    const texSize = mobile ? 256 : 512;
    return STICKERS.map((def) => {
      const material = makeMaterial(makeTexture(def.id, texSize, mobile ? 2 : 4), reveal);
      const mesh = buildDecal(probe, ray, def, material);
      if (!mesh) {
        material.map.dispose();
        material.dispose();
        return null;
      }
      mesh.receiveShadow = shadows;
      return { def, mesh, u: material.userData.sticker, show: 0, active: 0 };
    }).filter(Boolean);
  }, [scene, reveal, mobile, shadows]);

  useEffect(() => {
    const head = scene.getObjectByName("head");
    stickers.forEach((s) => head.add(s.mesh));
    return () =>
      stickers.forEach((s) => {
        s.mesh.removeFromParent();
        s.mesh.geometry.dispose();
        s.mesh.material.map.dispose();
        s.mesh.material.dispose();
      });
  }, [scene, stickers]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const markers = scrollState.markers;
    const f = timelineIndex(markers, scrollState.y);
    const t = state.clock.elapsedTime;
    for (const s of stickers) {
      const k = markers.findIndex((m) => s.def.shot.includes(m.name));
      // shots absent from this layout (e.g. works-turn on mobile) fall back via the list order
      const show = k < 0 ? 0 : smooth(k - 0.38, k + 0.02, f);
      const active = k < 0 ? 0 : 1 - smooth(0.3, 0.75, Math.abs(f - k));
      s.show = reduced ? show : damp(s.show, show, 7, dt);
      s.active = reduced ? active : damp(s.active, active, 5, dt);
      // ease-out-back landing + a small twist that settles as it sticks
      const x = s.show;
      const back = 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
      s.u.uShow.value = Math.min(1.06, Math.max(0, back)) * Math.min(1, x * 3);
      s.u.uTwist.value = (1 - x) * 0.5;
      s.u.uActive.value = s.active;
      s.u.uTime.value = t;
      s.mesh.visible = x > 0.002;
    }
  });

  return null;
}

FaceStickers.propTypes = {
  scene: PropTypes.object.isRequired,
  reveal: PropTypes.object.isRequired,
  mobile: PropTypes.bool,
  reduced: PropTypes.bool,
  shadows: PropTypes.bool,
};
