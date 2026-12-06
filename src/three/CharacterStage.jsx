import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor, useProgress } from "@react-three/drei";
import { useLenis } from "lenis/react";
import { NeutralToneMapping, SRGBColorSpace } from "three";
import Character from "./Character";
import CameraRig from "./CameraRig";
import Lights from "./Lights";
import StageLoader from "../components/StageLoader";
import { getStageProfile } from "./device";
import {
  measureMarkers,
  scrollState,
  setScrollY,
  subscribeStageActive,
  trackPointer,
} from "./scrollState";

/**
 * Fixed, full-viewport WebGL stage behind the page content (lazy-loaded chunk).
 * - one model only (desktop or mobile), chosen once
 * - camera driven by the scroll timeline, synchronised with Lenis
 * - pauses rendering while fully covered (contact / footer)
 */
export default function CharacterStage({ onError }) {
  const profile = useMemo(getStageProfile, []);
  const [active, setActive] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [dprCap, setDprCap] = useState(profile.dpr[1]);
  const lookRef = useRef(1);
  const { progress } = useProgress();

  // Lenis drives the scroll; its animated value is the source of truth for the camera.
  useLenis((lenis) => setScrollY(lenis.animatedScroll ?? lenis.scroll));

  useEffect(() => {
    // fallback for environments where Lenis does not emit (it still scrolls the window)
    const onScroll = () => setScrollY(window.scrollY);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    let raf = 0;
    const remeasure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measureMarkers);
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    document.fonts?.ready.then(remeasure);
    remeasure();

    const stopPointer = profile.reduced || profile.mobile ? () => {} : trackPointer();
    const unsub = subscribeStageActive(setActive);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      ro.disconnect();
      cancelAnimationFrame(raf);
      stopPointer();
      unsub();
      scrollState.entrance = 0;
    };
  }, [profile]);

  const handleLoaded = useCallback(() => setLoaded(true), []);

  const handleCreated = useCallback(
    ({ gl }) => {
      gl.outputColorSpace = SRGBColorSpace;
      // Khronos PBR Neutral: keeps the texture hues (no ACES push toward orange skin,
      // no AgX lift of the dark hair / beard); same on every device
      gl.toneMapping = NeutralToneMapping;
      gl.toneMappingExposure = 1.12;
      gl.domElement.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        onError?.();
      });
    },
    [onError]
  );

  return (
    <>
      <div
        className="stage"
        aria-hidden="true"
        style={{ visibility: active ? "visible" : "hidden" }}
      >
        <Canvas
          className="stage__canvas"
          dpr={[profile.dpr[0], dprCap]}
          frameloop={active ? "always" : "never"}
          shadows={profile.shadows}
          gl={{
            antialias: profile.antialias,
            alpha: true,
            powerPreference: "high-performance",
            stencil: false,
          }}
          camera={{ fov: 28, near: 0.05, far: 30, position: [0, 0.6, 2.4] }}
          onCreated={handleCreated}
        >
          <PerformanceMonitor
            onDecline={() => setDprCap((d) => Math.max(1, d - 0.25))}
            onIncline={() => setDprCap((d) => Math.min(profile.dpr[1], d + 0.25))}
          />
          <AdaptiveDpr pixelated={false} />
          <Lights shadows={profile.shadows} environment={profile.environment} mobile={profile.mobile} />
          <Suspense fallback={null}>
            <Character
              url={profile.model}
              reduced={profile.reduced}
              shadows={profile.shadows}
              mobile={profile.mobile}
              onLoaded={handleLoaded}
              lookRef={lookRef}
            />
          </Suspense>
          <CameraRig mobile={profile.mobile} reduced={profile.reduced} lookRef={lookRef} />
        </Canvas>
      </div>
      <StageLoader progress={loaded ? 100 : progress} hidden={loaded} />
    </>
  );
}

CharacterStage.propTypes = {
  onError: PropTypes.func,
};
