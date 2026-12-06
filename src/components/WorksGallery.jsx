import { useCallback, useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { motion, useReducedMotion } from "framer-motion";
import { works } from "../data/works";
import useMediaQuery from "../hooks/useMediaQuery";
import useScrollCallback from "../hooks/useScrollCallback";
import ProjectModal from "./ProjectModal";
import StickerBadges from "./StickerBadges";

const WorkCard = ({ work, onOpen }) => (
  <button type="button" className="work-card" onClick={(e) => onOpen(work, e.currentTarget)}>
    <span className="work-card__index">{work.index}</span>
    <figure className="work-card__media">
      <img src={work.imgSrc} alt="" loading="lazy" decoding="async" />
    </figure>
    <span className="work-card__body">
      <span className="work-card__title">{work.title}</span>
      <span className="work-card__tags">
        {work.tags.slice(0, 3).map((t) => (
          <span key={t} className="tag">{t}</span>
        ))}
      </span>
    </span>
    <span className="work-card__cta" aria-hidden="true">
      <span className="material-symbols-rounded">arrow_outward</span>
    </span>
  </button>
);

WorkCard.propTypes = {
  work: PropTypes.object.isRequired,
  onOpen: PropTypes.func.isRequired,
};

/**
 * "Mes réalisations".
 * Desktop: sticky 100vh stage, the track translates horizontally with vertical scroll
 * (section height = horizontal distance + one viewport). Camera markers are placed along
 * the pinned range so the character turns while the panels slide in.
 * Mobile / reduced motion: vertical, touch-friendly grid.
 */
const WorksGallery = () => {
  const reduce = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const horizontal = wide && !reduce;

  const [selected, setSelected] = useState(null);
  const [range, setRange] = useState(0);
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);

  const onOpen = useCallback((work) => setSelected(work), []);
  const onClose = useCallback(() => setSelected(null), []);

  useLayoutEffect(() => {
    if (!horizontal || !trackRef.current) return undefined;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      setRange(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [horizontal]);

  useScrollCallback(() => {
    if (!horizontal || !sectionRef.current || !trackRef.current || range <= 0) return;
    const top = sectionRef.current.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, -top / range));
    trackRef.current.style.transform = `translate3d(${-p * range}px,0,0)`;
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
  });

  const heading = (
    <header className="works__heading">
      <div className="section-head">
        <p className="eyebrow">Réalisations</p>
        <StickerBadges shot="works-in" />
      </div>
      <h2 className="headline-2 font-display mt-3">Mes réalisations</h2>
      <p className="text-ink-300 mt-3 max-w-[38ch]">
        {works.length} projets — sélectionnez une carte pour découvrir le détail.
      </p>
    </header>
  );

  if (horizontal) {
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    return (
      <section
        id="work"
        ref={sectionRef}
        className="works works--horizontal"
        style={{ height: range + vh }}
        aria-label="Mes réalisations"
      >
        <span className="works__marker" data-shot="works-in" data-shot-anchor="0" style={{ top: 0 }} />
        <span className="works__marker" data-shot="works-turn" data-shot-anchor="0" style={{ top: range * 0.4 }} />
        <span className="works__marker" data-shot="works-end" data-shot-anchor="0" style={{ top: range }} />
        <div className="works__sticky">
          {heading}
          <div ref={trackRef} className="works__track">
            {works.map((w) => (
              <WorkCard key={w.id} work={w} onOpen={onOpen} />
            ))}
          </div>
          <div className="works__footer" aria-hidden="true">
            <span className="works__progress"><span ref={progressRef} /></span>
            <span className="works__hint">Continuez à défiler</span>
          </div>
        </div>
        <ProjectModal work={selected} onClose={onClose} />
      </section>
    );
  }

  return (
    <section id="work" className="works works--vertical section" aria-label="Mes réalisations">
      <span className="works__marker" data-shot="works-in" data-shot-anchor="0.6" style={{ top: 0 }} />
      <div className="container">
        {heading}
        <div className="works__grid">
          {works.map((w, i) => (
            <motion.div
              key={w.id}
              initial={reduce ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: (i % 2) * 0.08 }}
            >
              <WorkCard work={w} onOpen={onOpen} />
            </motion.div>
          ))}
        </div>
      </div>
      <span className="works__marker" data-shot="works-end" data-shot-anchor="0.4" style={{ bottom: 0 }} />
      <ProjectModal work={selected} onClose={onClose} />
    </section>
  );
};

export default WorksGallery;
