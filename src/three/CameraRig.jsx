import { useMemo } from "react";
import PropTypes from "prop-types";
import { useFrame, useThree } from "@react-three/fiber";
import { cameraShots } from "./cameraShots";
import { createPose, dampPose, sampleTimeline } from "./cameraTimeline";
import { scrollState } from "./scrollState";

/**
 * Drives the camera from the scroll timeline every frame.
 * target pose  = sampleTimeline(markers, shots, scrollY)
 * current pose = damped toward target (reversible: it only depends on scroll position)
 */
export default function CameraRig({ mobile, reduced, lookRef }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const shots = mobile ? cameraShots.mobile : cameraShots.desktop;
  const target = useMemo(createPose, []);
  const pose = useMemo(() => {
    const p = createPose();
    return Object.assign(p, shots.hero, { target: [...shots.hero.target] });
  }, [shots]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    sampleTimeline(target, scrollState.markers, shots, scrollState.y);

    // entrance: start further away and slightly turned, settle as the model reveals
    const e = scrollState.entrance;
    target.dist += (1 - e) * 0.9;
    target.yaw += (1 - e) * 0.45;
    target.pitch += (1 - e) * 0.05;

    if (reduced) Object.assign(pose, target, { target: [...target.target] });
    else dampPose(pose, target, 3.4, dt);
    lookRef.current = pose.look;

    const [tx, ty, tz] = pose.target;
    const cp = Math.cos(pose.pitch);
    camera.position.set(
      tx + pose.dist * Math.sin(pose.yaw) * cp,
      ty + pose.dist * Math.sin(pose.pitch),
      tz + pose.dist * Math.cos(pose.yaw) * cp
    );
    camera.lookAt(tx, ty, tz);
    camera.fov = pose.fov;
    // framing: shift the image without changing perspective
    const w = size.width;
    const h = size.height;
    camera.setViewOffset(w, h, -pose.sx * w, pose.sy * h, w, h);
    camera.updateProjectionMatrix();
  });

  return null;
}

CameraRig.propTypes = {
  mobile: PropTypes.bool,
  reduced: PropTypes.bool,
  lookRef: PropTypes.object.isRequired,
};
