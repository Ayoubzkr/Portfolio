import PropTypes from "prop-types";
import { Environment, Lightformer } from "@react-three/drei";

/**
 * Cinematic portrait lighting for the textured character:
 *  - soft frontal key (slightly above / left of camera), neutral-warm, casting soft shadows
 *  - subtle cool fill from the right so the shadow side keeps its detail
 *  - controlled rim lights from behind (cool right, warm left) to separate the silhouette
 *  - a procedural environment (Lightformers, rendered once — no HDR download) for soft IBL
 *    and the catchlights in the eyes
 */
export default function Lights({ shadows, environment, mobile }) {
  return (
    <>
      <hemisphereLight args={["#e3e9f4", "#1a1b21", 0.45]} />
      <directionalLight
        position={[-1.3, 1.9, 3.2]}
        intensity={1.95}
        color="#fff8f3"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-0.7}
        shadow-camera-right={0.7}
        shadow-camera-top={1.1}
        shadow-camera-bottom={-0.2}
        shadow-camera-near={0.5}
        shadow-camera-far={8}
      />
      <directionalLight position={[2.6, 0.5, 1.8]} intensity={0.8} color="#c9dbff" />
      <directionalLight position={[2.1, 2.0, -2.6]} intensity={1.25} color="#a9c8ff" />
      <directionalLight position={[-2.4, 1.4, -2.2]} intensity={0.65} color="#ffdcc0" />
      {environment && (
        <Environment resolution={mobile ? 64 : 128} frames={1}>
          {/* soft frontal key panel */}
          <Lightformer form="rect" intensity={1.1} color="#fff6ee" position={[-1.6, 2.0, 3.6]} scale={[3, 2, 1]} />
          {/* small bright panel near the camera axis: the catchlight in the eyes */}
          <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[-0.5, 1.5, 3.0]} scale={[0.7, 0.45, 1]} />
          {/* cool fill + rim */}
          <Lightformer form="rect" intensity={0.45} color="#cfe0ff" position={[3.2, 0.6, 1.2]} scale={[2, 2, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#a8c4ff" position={[2.4, 1.6, -3]} scale={[2, 3, 1]} />
          <Lightformer form="ring" intensity={0.35} color="#ffffff" position={[0, 4, 0]} rotation-x={Math.PI / 2} scale={2} />
        </Environment>
      )}
    </>
  );
}

Lights.propTypes = {
  shadows: PropTypes.bool,
  environment: PropTypes.bool,
  mobile: PropTypes.bool,
};
