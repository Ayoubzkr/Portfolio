import PropTypes from "prop-types";
import { stickersForShot, stickerUrl } from "../three/stickers";

/**
 * The stickers owned by a section, repeated as small badges next to its text, so the visitor
 * links what lands on the face with what they are reading. Purely decorative (the text says it).
 */
export default function StickerBadges({ shot, active = true, className = "" }) {
  const list = stickersForShot(shot);
  if (!list.length) return null;
  return (
    <span className={`sticker-badges ${active ? "is-on" : ""} ${className}`} aria-hidden="true">
      {list.map((s, i) => (
        <img
          key={s.id}
          src={stickerUrl(s.id)}
          alt=""
          title={s.label}
          width="44"
          height="44"
          style={{ "--tilt": `${s.rot * -0.6}deg`, "--i": i }}
          draggable="false"
        />
      ))}
    </span>
  );
}

StickerBadges.propTypes = {
  shot: PropTypes.string.isRequired,
  active: PropTypes.bool,
  className: PropTypes.string,
};
