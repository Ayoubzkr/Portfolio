import { motion, useReducedMotion } from "framer-motion";
import StickerBadges from "./StickerBadges";

const aboutItems = [
  { label: "Projets", number: 10 },
  { label: "Ans d'expérience", number: 3 },
];

const About = () => {
  const reduce = useReducedMotion();
  const fade = (delay = 0, y = 20) => ({
    initial: reduce ? false : { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <section id="about" className="section section--story" data-shot="about">
      <div className="container">
        <motion.div className="glass-panel max-w-2xl p-7 md:p-10" {...fade(0, 50)}>
          <div className="section-head mb-5">
            <p className="eyebrow">À propos</p>
            <StickerBadges shot="about" />
          </div>
          <motion.p className="text-ink-100 mb-6 md:mb-10 md:text-xl leading-relaxed" {...fade(0.15)}>
            Je suis <strong className="text-accent font-semibold">Ayoub Zokri</strong>,
            un développeur informatique passionné, spécialisé dans la création
            de solutions technologiques innovantes{" "}
            <span className="text-accent">pour répondre aux besoins des utilisateurs</span>. <br />
            Mon expertise couvre le développement web, la programmation orientée objet,
            la conception de bases de données et l&apos;intégration de technologies externes.
          </motion.p>

          <div className="flex flex-wrap items-center gap-6 md:gap-10">
            {aboutItems.map(({ label, number }, key) => (
              <motion.div
                key={key}
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: key * 0.15 + 0.3, duration: 0.5 }}
              >
                <div className="flex items-baseline md:mb-1">
                  <span className="font-display text-4xl md:text-5xl">{number}</span>
                  <span className="text-accent font-semibold md:text-3xl">+</span>
                </div>
                <p className="text-sm text-ink-300">{label}</p>
              </motion.div>
            ))}

            <motion.img
              src="images/file (1).svg"
              alt="Logo"
              width={80}
              height={80}
              className="ml-auto md:w-[40px] md:h-[40px] opacity-80"
              initial={reduce ? false : { opacity: 0, rotate: -10, scale: 0.8 }}
              whileInView={{ opacity: 0.8, rotate: 0, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.6, ease: "easeOut" }}
              viewport={{ once: true }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
