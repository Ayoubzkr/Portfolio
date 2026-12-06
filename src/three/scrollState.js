/**
 * Mutable, React-free state shared between the DOM (scroll, pointer, layout) and the
 * render loop. Nothing here triggers React renders; the 3D scene reads it every frame.
 *
 * Camera markers: any element with `data-shot="<name>"` becomes a keyframe on the scroll
 * timeline. The shot is fully reached when the element's top crosses
 * `data-shot-anchor` (fraction of the viewport height, default 0.5).
 * The stage stops rendering once the element marked `data-stage-end` reaches the top.
 */
export const scrollState = {
  y: 0,
  vh: typeof window !== "undefined" ? window.innerHeight : 800,
  markers: [], // [{ name, y }]
  stopY: Infinity,
  pointer: { x: 0, y: 0, active: false }, // -1..1, y up; active = pointer inside the window
  entrance: 0, // 0..1, set by the character once loaded
};

export function setScrollY(y) {
  scrollState.y = y;
  notifyActive();
}

export function measureMarkers() {
  if (typeof document === "undefined") return;
  const vh = window.innerHeight;
  const sy = window.scrollY;
  scrollState.vh = vh;
  const out = [];
  let last = -Infinity;
  document.querySelectorAll("[data-shot]").forEach((el) => {
    const anchor = parseFloat(el.dataset.shotAnchor ?? "0.5");
    const top = el.getBoundingClientRect().top + sy;
    let y = Math.max(0, top - vh * anchor);
    if (y <= last) y = last + 1; // keep the timeline strictly increasing
    last = y;
    out.push({ name: el.dataset.shot, y });
  });
  scrollState.markers = out;
  const end = document.querySelector("[data-stage-end]");
  scrollState.stopY = end ? end.getBoundingClientRect().top + sy : Infinity;
  notifyActive();
}

/* ---- stage active flag (rendering is paused while the stage is fully covered) ---- */
const listeners = new Set();
let active = true;
function notifyActive() {
  const next = scrollState.y < scrollState.stopY;
  if (next !== active) {
    active = next;
    listeners.forEach((fn) => fn(active));
  }
}
export function subscribeStageActive(fn) {
  listeners.add(fn);
  fn(active);
  return () => listeners.delete(fn);
}

/* ---- pointer ---- */
export function trackPointer() {
  const onMove = (e) => {
    scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    scrollState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    scrollState.pointer.active = true;
  };
  const onLeave = () => {
    scrollState.pointer.x = 0;
    scrollState.pointer.y = 0;
    scrollState.pointer.active = false;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  window.addEventListener("blur", onLeave);
  return () => {
    window.removeEventListener("blur", onLeave);
    window.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
  };
}
