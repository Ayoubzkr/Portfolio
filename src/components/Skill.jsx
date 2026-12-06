/**
 * @copyright 2024 ayoubzokri
 * @license Apache-2.0
 */
import { motion, useReducedMotion } from "framer-motion";
import SkillCard from "./SkillCard";
import StickerBadges from "./StickerBadges";

const skillItem = [
   
    {
        imgSrc: '/images/html-5.svg',
        label: 'HTML',
        desc: 'Structure web'
    }, 
    {
        imgSrc: '/images/css3.svg',
        label: 'CSS',
        desc: 'Style web'
    },
    {
        imgSrc: '/images/javascript.svg',
        label: 'JavaScript',
        desc: 'Dynamique web'
    },
    {
        imgSrc: '/images/bootstrap.svg',
        label: 'Bootstrap',
        desc: 'Style web'
    },
    {
        imgSrc: '/images/tailwind-css-2.svg',
        label: 'TailwindCSS',
        desc: 'Framework CSS'
    },
    {
        imgSrc: '/images/c.svg',
        label: 'C',
        desc: 'Système'
    },
    {
        imgSrc: '/images/java.svg',
        label: 'Java',
        desc: 'Applications'
    },
    {
        imgSrc: '/images/vbnet.svg',
        label: 'VB.Net',
        desc: 'Applications .NET'
    },
    {
        imgSrc: '/images/csharp.svg',
        label: 'C#',
        desc: 'Applications .NET'
    },
    {
        imgSrc: '/images/php.svg',
        label: 'PHP',
        desc: 'Serveur web'
    },
    {
        imgSrc: '/images/react.svg',
        label: 'React',
        desc: 'Interface web'
    },
    {
        imgSrc: '/images/angular.svg',
        label: 'Angular',
        desc: 'Framework front-end'
    },
    {
        imgSrc: '/images/python.svg',
        label: 'Python',
        desc: 'Polyvalent'
    },
    {
        imgSrc: '/images/mysql.svg',
        label: 'Mysql',
        desc: 'Basse Donée '
    },
];

const Skill = () => {
    const reduce = useReducedMotion();
    return (
        <section className="section section--story" id="competences" data-shot="skills" data-shot-anchor="0.6">
            <div className="container">
                <motion.div
                    className="glass-panel p-6 md:p-10 lg:max-w-[58%]"
                    initial={reduce ? false : { opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    viewport={{ once: true, amount: 0.15 }}
                >
                    <div className="section-head mb-3">
                        <p className="eyebrow">Compétences</p>
                        <StickerBadges shot="skills" />
                    </div>
                    <h2 className="headline-2 font-display">
                        Technologies clés que j&apos;utilise
                    </h2>
                    <p className="text-ink-300 mt-3 mb-8 max-w-[50ch]">
                        Découvrez les outils et technologies puissants que j&apos;utilise pour créer des sites web et des applications exceptionnels et performants.
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {skillItem.map(({ imgSrc, label, desc }, key) => (
                            <motion.div
                                key={key}
                                initial={reduce ? false : { opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: (key % 6) * 0.06 }}
                                viewport={{ once: true }}
                            >
                                <SkillCard imgSrc={imgSrc} label={label} desc={desc} />
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Skill;
