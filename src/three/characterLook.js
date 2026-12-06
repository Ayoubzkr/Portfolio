import { Color } from "three";

/**
 * Art-direction pass on the GLB materials, applied at load time.
 * Only scalar parameters are tuned — base-colour maps, normal maps and colours stay as exported,
 * so the character keeps its identity and the hair / beard colours.
 *
 *  - skin: softer, less glossy, slight sheen (velvety, not plastic), map graded away from orange
 *  - hair / beard: fibre-like sheen + stronger strand normals
 *  - eyes: glossy cornea-like reflections (catchlights come from the environment), clearer iris
 */
const LOOK = {
  Skin: { desat: 0.3, lift: 1.1, roughness: 0.62, specularIntensity: 0.32, sheen: 0.22, sheenRoughness: 0.65, sheenColor: "#ffd9c6", normalScale: 0.65 },
  Hair: { desat: 0.2, lift: 1.0, roughness: 0.55, specularIntensity: 0.45, sheen: 0.3, sheenRoughness: 0.4, sheenColor: "#5a4636", normalScale: 1.5 },
  Beard: { desat: 0.3, lift: 0.92, roughness: 0.78, specularIntensity: 0.3, sheen: 0.18, sheenRoughness: 0.55, sheenColor: "#3e3128", normalScale: 1.4 },
  Clothing: { roughness: 0.9, specularIntensity: 0.25, sheen: 0.5, sheenRoughness: 0.7, sheenColor: "#3b3f4a" },
  Eyebrows: { roughness: 0.75 },
  Eye: { roughness: 0.08, specularIntensity: 0.7, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5 },
  Iris: { colorScale: 1.05, roughness: 0.14, envMapIntensity: 1.7 },
  Pupil: { roughness: 0.04, specularIntensity: 0.8, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8 },
};
// current character GLB: one textured material for skin / hair / beard / T-shirt (colours already
// graded in its textures), separate per-eye iris materials and a dental set
// the warm key light pushes the textured skin toward orange-brown: same kind of map grade as the old Skin
LOOK.Character = { desat: 0.22, lift: 1.14 };
LOOK.Iris_L = LOOK.Iris;
LOOK.Iris_R = LOOK.Iris;
LOOK.Teeth = { roughness: 0.35, envMapIntensity: 0.8 };
LOOK.Gums = { roughness: 0.55, envMapIntensity: 0.6 };
LOOK.MouthInterior = { roughness: 1, envMapIntensity: 0.2 };

/**
 * Colour grade applied right after the base-colour texture lookup: pulls part of the saturation
 * out of the map (the baked skin reads orange under the scene lights) and adjusts its brightness.
 * The texture itself is untouched.
 */
function gradeMap(m, desat, lift) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (shader, renderer) => {
    prev?.call(m, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
{ float l = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l), ${desat.toFixed(3)}) * ${lift.toFixed(3)}; }`
    );
  };
  const key = `grade-${desat}-${lift}`;
  const prevKey = m.customProgramCacheKey?.bind(m);
  m.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|${key}`;
}

export function refineMaterial(m) {
  const look = LOOK[m.name];
  if (!look) return m;
  if (look.color) m.color.multiply(new Color(look.color));
  if (look.desat !== undefined) gradeMap(m, look.desat, look.lift);
  if (look.colorScale) m.color.multiplyScalar(look.colorScale);
  if (look.roughness !== undefined) m.roughness = look.roughness;
  if (look.envMapIntensity !== undefined) m.envMapIntensity = look.envMapIntensity;
  if (look.normalScale !== undefined && m.normalMap) m.normalScale.setScalar(look.normalScale);
  if (m.isMeshPhysicalMaterial) {
    if (look.specularIntensity !== undefined) m.specularIntensity = look.specularIntensity;
    if (look.sheen !== undefined) {
      m.sheen = look.sheen;
      m.sheenRoughness = look.sheenRoughness;
      m.sheenColor = new Color(look.sheenColor);
    }
    if (look.clearcoat !== undefined) {
      m.clearcoat = look.clearcoat;
      m.clearcoatRoughness = look.clearcoatRoughness;
    }
  }
  m.needsUpdate = true;
  return m;
}
