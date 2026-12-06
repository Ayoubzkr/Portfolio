import { useRef, useState } from "react";
import { resumeEntries } from "../data/resume";
import useScrollCallback from "../hooks/useScrollCallback";
import { isMobileViewport } from "../three/device";
import StickerBadges from "./StickerBadges";

/**
 * "Parcours" — visual narrative built from the CV.
 * Every entry is a camera marker (data-shot); the entry crossing the reading line becomes
 * active (full opacity + details), the others dim. Driven by scroll position → reversible.
 */
const Resume = () => {
  const [active, setActive] = useState(-1);
  const activeRef = useRef(-1);
  const itemRefs = useRef([]);
  const railRef = useRef(null);
  const listRef = useRef(null);

  useScrollCallback(() => {
    // cards sit at the bottom of each step on small screens → lower reading line there
    const line = window.innerHeight * (window.innerWidth < 1024 ? 0.82 : 0.55);
    let next = -1;
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      const card = el.querySelector(".timeline__card") ?? el;
      const r = card.getBoundingClientRect();
      if (r.top <= line) next = i;
    });
    // un-activate once the last entry has scrolled away
    const last = itemRefs.current[itemRefs.current.length - 1];
    if (last && last.getBoundingClientRect().bottom < window.innerHeight * 0.2) next = -1;
    if (next !== activeRef.current) {
      activeRef.current = next;
      setActive(next);
    }
    // timeline progress line
    if (listRef.current && railRef.current) {
      const r = listRef.current.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (line - r.top) / r.height));
      railRef.current.style.transform = `scaleY(${p})`;
    }
  });

  return (
    <section id="parcours" className="resume" aria-labelledby="parcours-title">
      <div className="resume__scrim" aria-hidden="true" />
      <div className="resume__column">
        <header className="resume__intro" data-shot="resume-intro" data-shot-anchor="0.6">
          <p className="eyebrow">Parcours</p>
          <h2 id="parcours-title" className="headline-2 font-display mt-3">
            Formation &amp; expériences
          </h2>
          <p className="text-ink-300 mt-4 max-w-[42ch]">
            De la physique au génie informatique : les étapes qui ont construit mon métier de
            développeur.
          </p>
        </header>

        <ol ref={listRef} className="timeline">
          <span className="timeline__rail" aria-hidden="true">
            <span ref={railRef} className="timeline__rail-fill" />
          </span>
          {resumeEntries.map((entry, i) => (
            <li
              key={entry.shot}
              ref={(el) => (itemRefs.current[i] = el)}
              data-shot={entry.shot}
              data-shot-anchor={isMobileViewport() ? "0.05" : "0.55"}
              className={`timeline__item ${i === active ? "is-active" : ""} ${i < active ? "is-past" : ""}`}
              aria-current={i === active ? "step" : undefined}
            >
              <span className="timeline__dot" aria-hidden="true" />
              <article className="timeline__card">
                <div className="timeline__head">
                  <p className="timeline__period">{entry.period}</p>
                  <StickerBadges shot={entry.shot} active={i <= active} />
                </div>
                <h3 className="timeline__title">{entry.title}</h3>
                <p className="timeline__place">{entry.place}</p>
                {entry.points.length > 0 && (
                  <div className="timeline__details">
                    <ul>
                      {entry.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Resume;
