import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { FaGithub } from "react-icons/fa";

/**
 * Project details dialog. Escape, the close button and a click on the backdrop close it.
 * Page scrolling (Lenis + native) is locked while open; focus moves into the dialog,
 * is trapped there, and returns to the card that opened it.
 */
const ProjectModal = ({ work, onClose }) => {
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const open = !!work;

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    lenis?.stop();
    document.documentElement.classList.add("modal-open");
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab" && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("modal-open");
      lenis?.start();
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, lenis, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.3 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="modal__panel"
            data-lenis-prevent
            initial={reduce ? false : { opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              ref={closeRef}
              type="button"
              className="modal__close"
              onClick={onClose}
              aria-label="Fermer"
            >
              <span className="material-symbols-rounded" aria-hidden="true">close</span>
            </button>

            <p className="modal__ghost" aria-hidden="true">{work.index}</p>
            <figure className="modal__media">
              <img src={work.imgSrc} alt={work.title} />
            </figure>
            <div className="modal__body">
              <p className="eyebrow">Projet {work.index}</p>
              <h3 id="project-modal-title" className="modal__title">{work.title}</h3>
              <ul className="flex flex-wrap gap-2 mt-4" aria-label="Technologies">
                {work.tags.map((t) => (
                  <li key={t} className="tag">{t}</li>
                ))}
              </ul>
              <p className="text-ink-200 leading-relaxed mt-6">{work.summary}</p>
              <div className="flex flex-wrap gap-3 mt-8">
                <a href={work.projectLink} className="btn btn-primary">
                  Voir le projet
                  <span className="material-symbols-rounded" aria-hidden="true">arrow_outward</span>
                </a>
                {work.githubLink && (
                  <a
                    href={work.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline"
                  >
                    <FaGithub aria-hidden="true" /> GitHub
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

ProjectModal.propTypes = {
  work: PropTypes.object,
  onClose: PropTypes.func.isRequired,
};

export default ProjectModal;
