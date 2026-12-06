import PropTypes from "prop-types";

/** Minimal loading indicator shown while the 3D chunk / model download. Pure DOM, no three.js. */
const StageLoader = ({ progress = null, hidden = false }) => (
  <div
    className={`stage-loader ${hidden ? "is-hidden" : ""}`}
    role="status"
    aria-live="polite"
    aria-hidden={hidden}
  >
    <span className="stage-loader__ring" />
    <span className="stage-loader__label">
      {progress === null ? "Chargement" : `${Math.round(progress)}%`}
    </span>
  </div>
);

StageLoader.propTypes = {
  progress: PropTypes.number,
  hidden: PropTypes.bool,
};

export default StageLoader;
