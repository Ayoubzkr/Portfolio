import { ReactLenis } from 'lenis/react';
import PropTypes from 'prop-types';
import { prefersReducedMotion } from '../three/device';

/**
 * Smooth scrolling for the whole document (root mode: the window keeps its real scroll
 * position, so sticky sections, anchors and keyboard scrolling keep working).
 * The previous `body { overflow: hidden }` override was removed: it blocked keyboard /
 * scrollbar / native touch scrolling and is not needed by Lenis.
 */
const LenisWrapper = ({ children }) => {
  const reduced = prefersReducedMotion();
  return (
    <ReactLenis
      root
      options={{
        lerp: reduced ? 1 : 0.1,
        smoothWheel: !reduced,
        syncTouch: false,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
      }}
    >
      {children}
    </ReactLenis>
  );
};

LenisWrapper.propTypes = {
  children: PropTypes.node,
};

export default LenisWrapper;
