/**
 * Device / capability helpers. Everything here is evaluated once per page load,
 * so a single model is chosen and the other one is never downloaded.
 */

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const isMobileViewport = () =>
  typeof window !== "undefined" &&
  (window.matchMedia?.("(max-width: 767px)").matches ||
    (window.matchMedia?.("(pointer: coarse)").matches &&
      window.matchMedia?.("(max-width: 1024px)").matches));

let webglCache;
export function hasWebGL() {
  if (webglCache !== undefined) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    webglCache = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** Rendering profile: desktop gets the 103k textured model + richer lighting, mobile the 36k one. */
export function getStageProfile() {
  const mobile = isMobileViewport();
  const reduced = prefersReducedMotion();
  return {
    mobile,
    reduced,
    model: mobile ? "/models/me-final-mobile.glb" : "/models/me-final.glb",
    dpr: mobile ? [1, 1.5] : [1, 1.75],
    antialias: !mobile,
    shadows: !mobile,
    environment: true, // small procedural env (64px on mobile): IBL + catchlights in the eyes
  };
}
