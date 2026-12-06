/**
 * Adds the entrance dissolve (and, optionally, the soft fade at the base of the bust) to a
 * material loaded from the GLB — WITHOUT replacing it. Colour maps, normal maps, roughness,
 * transparency etc. stay exactly as exported; only two small shader snippets are injected.
 *
 * Uniforms are shared by every patched material so one value drives the whole character.
 */
export function createRevealUniforms() {
  return {
    uReveal: { value: 2.0 }, // world-space height revealed (model top ≈ 0.91)
    uEdgeColor: { value: [1.0, 0.85, 0.72] },
    uBaseFade: { value: [0.02, 0.2] },
  };
}

export function patchMaterial(material, uniforms, { baseFade = false } = {}) {
  if (material.userData.revealPatched) return material;
  material.userData.revealPatched = true;

  if (baseFade) {
    material.transparent = true;
    material.premultipliedAlpha = true;
  }

  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    prev?.call(material, shader, renderer);
    shader.uniforms.uReveal = uniforms.uReveal;
    shader.uniforms.uEdgeColor = uniforms.uEdgeColor;
    shader.uniforms.uBaseFade = uniforms.uBaseFade;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vWorldY;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;"
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying float vWorldY;\nuniform float uReveal; uniform vec3 uEdgeColor; uniform vec2 uBaseFade;"
      )
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vWorldY > uReveal) discard;")
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight += uEdgeColor * (1.0 - smoothstep(0.0, 0.03, uReveal - vWorldY)) * 1.4;
${baseFade ? "diffuseColor.a *= smoothstep(uBaseFade.x, uBaseFade.y, vWorldY);" : ""}
#include <opaque_fragment>`
      );
  };
  // keep three's program cache correct for the two variants
  const prevKey = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|reveal${baseFade ? "-fade" : ""}`;
  material.needsUpdate = true;
  return material;
}
