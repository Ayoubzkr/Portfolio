import { useRef } from "react";
import PropTypes from "prop-types";
import { motion, useReducedMotion } from "framer-motion";
import { ButtonOutline } from "./Button";
import useScrollCallback from "../hooks/useScrollCallback";

/**
 * Hero. With 3D available the right column is left empty: the character is framed there
 * by the camera (shot "hero"). Without WebGL the original portrait image is shown.
 * Hero copy fades out over the first ~45% of the viewport of scroll (reversible).
 */
const Hero = ({ use3D = false }) => {
  const reduce = useReducedMotion();
  const copyRef = useRef(null);
  const cueRef = useRef(null);

  useScrollCallback((y) => {
    const p = Math.min(1, Math.max(0, y / (window.innerHeight * 0.45)));
    if (copyRef.current) {
      copyRef.current.style.opacity = String(1 - p);
      copyRef.current.style.transform = reduce ? "" : `translate3d(0, ${-p * 40}px, 0)`;
    }
    if (cueRef.current) cueRef.current.style.opacity = String(1 - Math.min(1, p * 3));
  });

  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, delay, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <section id="home" data-shot="hero" data-shot-anchor="0" className="hero">
      <div className="container hero__grid">
        <div ref={copyRef} className="hero__copy">
          <motion.div className="flex items-center gap-3" {...rise(0.2)}>
            <figure className="img-box w-9 h-9 rounded-lg ring-1 ring-white/10">
              <img src="/images/avat.png" width={40} height={40} alt="Ayoub Zokri" className="img-cover" />
            </figure>
            <div className="flex items-center gap-1.5 text-ink-300 text-sm tracking-wide">
              <span className="relative w-2 h-2 rounded-full bg-emerald-400">
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping"></span>
              </span>
              À l&apos;écoute d&apos;opportunités
            </div>
          </motion.div>

          <motion.p className="eyebrow mt-10" {...rise(0.35)}>
            Portfolio
          </motion.p>
          <motion.h1 className="display mt-3" {...rise(0.45)}>
            Ayoub Zokri
          </motion.h1>
          <motion.h2 className="hero__role" {...rise(0.6)}>
            <span className="sr-only">Ayoub Zokri | </span>Développeur Full Stack
          </motion.h2>

          <motion.div className="flex flex-wrap items-center gap-3 mt-10" {...rise(0.75)}>
            <a
              href="/images/cv.pdf"
              download="Ayoub_Zokri_CV.pdf"
              className="btn btn-primary flex items-center gap-2"
            >
              <span className="material-symbols-rounded">download</span>
              Télécharger CV
            </a>
            <ButtonOutline href="#about" label="Voir plus" icon="arrow_downward" />
          </motion.div>
        </div>

        {use3D ? (
          <div className="hero__stage-space" aria-hidden="true" />
        ) : (
          <motion.div
            className="hidden lg:block"
            initial={reduce ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
          >
            <figure className="w-full max-w-[350px] ml-auto bg-gradient-to-t from-sky-400 via-25% via-sky-400/40 rounded-[60px] overflow-hidden">
              <img
                src="/images/file (2).png"
                width={1527}
                height={1937}
                alt="Ayoub Zokri"
                className="w-full h-[500px] object-cover object-top"
              />
            </figure>
          </motion.div>
        )}
      </div>

      <div ref={cueRef} className="scroll-cue" aria-hidden="true">
        <span className="scroll-cue__line"><span className="scroll-cue__dot" /></span>
        <span className="scroll-cue__label">Défiler</span>
      </div>
    </section>
  );
};

Hero.propTypes = {
  use3D: PropTypes.bool,
};

export default Hero;
