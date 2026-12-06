import { Component } from "react";
import PropTypes from "prop-types";

/** Any failure in the 3D stage (WebGL, model download…) falls back to the static page. */
export default class StageErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn("[stage] 3D experience disabled:", error?.message ?? error);
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

StageErrorBoundary.propTypes = {
  children: PropTypes.node,
  onError: PropTypes.func,
};
