/**
 * Projects — same list as components/Work.jsx.
 * `summary` is copied from each project's detail page (components/projects/*).
 * GitHub links that still contain the "yourusername" placeholder are treated as absent.
 */
const PLACEHOLDER = "yourusername";

const raw = [
  {
    imgSrc: "/images/project-1.jpg",
    title: "Un système de gestion du guichet automatique",
    tags: ["C", "Finance", "Development"],
    projectLink: "/projects/atm-management",
    githubLink: "https://github.com/yourusername/atm-management",
    summary:
      "Mon projet ATM en langage C est un système complet de gestion des guichets automatiques. Il permet aux utilisateurs de gérer leurs transactions bancaires, notamment les retraits, dépôts, virements et consultations de solde, tout en garantissant une sécurité avancée.",
  },
  {
    imgSrc: "/images/project-2.jpg",
    title: "CABDTR : gestion de cabinet dentaire",
    tags: ["VB.NET", "CRUD", "Desktop Application"],
    projectLink: "/projects/dental-cabinet-management",
    githubLink: "https://github.com/yourusername/dental-cabinet",
    summary:
      "Le système de gestion de cabinet dentaire est un logiciel développé en Visual Basic .NET pour aider à gérer les opérations courantes d'un cabinet dentaire. Il facilite la gestion des rendez-vous, des dossiers des patients, des traitements et de la facturation, tout en offrant une interface conviviale.",
  },
  {
    imgSrc: "/images/project-3.jpg",
    title: "Gestion intégrée pour les cabinets des opticiens",
    tags: ["PHP", "CRUD", "Printing"],
    projectLink: "/projects/optician-management",
    githubLink: "https://github.com/yourusername/optician-management",
    summary:
      "Mon projet de gestion de cabinet optique en PHP est une application web complète qui permet de gérer les données des patients, les consultations, et les commandes de lunettes. Il facilite également le suivi des paiements et la gestion des factures avec une interface simple et intuitive.",
  },
  {
    imgSrc: "/images/project-4.jpg",
    title: "Gestion des tâches ou missions éducatives",
    tags: ["PHP", "Education", "CRUD", "Printing"],
    projectLink: "/projects/educational-task-management",
    githubLink: "https://github.com/yourusername/educational-tasks",
    summary:
      "Le système de gestion des missions éducatives est une plateforme PHP qui permet de gérer les différentes entités du système éducatif. Vous pouvez ajouter, supprimer, et gérer des professeurs, des écoles, des devoirs, des examens, des étudiants, des groupes, et même gérer les paiements associés.",
  },
  {
    imgSrc: "/images/project-5.jpg",
    title: "Tic Tac Toe Game",
    tags: ["Java", "Game Development"],
    projectLink: "/projects/tic-tac-toe-game",
    githubLink: "https://github.com/yourusername/tic-tac-toe",
    summary:
      "Mon projet Tic Tac Toe en Java est un jeu interactif permettant à deux joueurs de s'affronter dans une grille 3x3. Le jeu vérifie automatiquement les conditions de victoire et affiche \"Win\" lorsqu'un joueur remporte la partie.",
  },
  {
    imgSrc: "/images/project-8.png",
    title: "Gestionnaire de Mots de Passe",
    tags: ["Java", "Java Application"],
    projectLink: "/projects/password-manager",
    githubLink: "https://github.com/yourusername/password-manager",
    summary:
      "Ce projet est une application de gestion de mots de passe développée en Java avec une interface graphique intuitive. Il permet aux utilisateurs de stocker, gérer et générer des mots de passe sécurisés tout en protégeant leurs données grâce au chiffrement AES.",
  },
  {
    imgSrc: "/images/project-6.jpg",
    title: "Site Web Nouvelle",
    tags: ["HTML", "CSS", "Web Design"],
    projectLink: "/projects/news-updates",
    githubLink: "https://github.com/yourusername/news-website",
    summary:
      "Mon projet de site de nouvelles en HTML et CSS est conçu pour afficher les actualités les plus récentes des dernières 24 heures. Il met en avant un design moderne et responsive pour offrir une expérience utilisateur optimale sur tous les appareils.",
  },
  {
    imgSrc: "/images/project-7.png",
    title: "Convertisseur de fichies texte en SQL",
    tags: ["C", "Development"],
    projectLink: "/projects/convert-text-to-sql",
    githubLink: "https://github.com/yourusername/text-to-sql-converter",
    summary:
      "Cet outil prend un fichier texte contenant des données structurées (comme des valeurs séparées par des virgules ou des tabulations) et génère des instructions SQL prêtes à être exécutées dans une base de données. Idéal pour les développeurs et les administrateurs de base de données.",
  },
  {
    imgSrc: "/images/forum.avif",
    title: "DevForum - Forum pour Développeurs",
    tags: ["Python", "Flask", "Tailwind CSS", "Web Development"],
    projectLink: "/projects/dev-forum",
    githubLink: "https://github.com/Ayoubzkr/forum",
    summary:
      "DevForum est une plateforme communautaire dédiée aux développeurs, permettant de partager des questions, des solutions et des expériences. Le projet utilise Flask comme backend et Tailwind CSS pour une interface utilisateur moderne et responsive.",
  },
  {
    imgSrc: "/images/AKDITAl.png",
    title: "AKDITAL - Application Médicale",
    tags: ["Java", "Spring Boot", "React", "Tailwind CSS", "Full Stack"],
    projectLink: "/projects/medibook",
    githubLink: "https://github.com/Ayoubzkr/application_medical/",
    summary:
      "AKDITAL est une application médicale complète qui permet aux patients de prendre rendez-vous en ligne avec leurs médecins. L'application comprend trois interfaces distinctes : patient, médecin et administrateur, chacune avec ses fonctionnalités spécifiques.",
  },
  {
    imgSrc: "/images/logoagc.png",
    title: "AGC - Gestion de Stock",
    tags: ["C#", ".NET", "Desktop Application", "Database"],
    projectLink: "/projects/stock-master",
    githubLink: "https://github.com/Ayoubzkr/",
    summary:
      "AGC est une application de bureau complète pour la gestion de stock, développée en C# avec .NET. L'application permet de gérer efficacement les inventaires, les fournisseurs, les commandes et les rapports pour les entreprises de toutes tailles.",
  },
  {
    imgSrc: "/images/cotrajets.png",
    title: "Plateforme Web de Gestion de Covoiturage",
    tags: ["React", "Laravel", "SQL", "Web App"],
    projectLink: "/projects/carpooling-platform",
    githubLink: "https://github.com/Ayoubzkr/cotrajets",
    summary:
      "Cette plateforme web de gestion de covoiturage permet aux utilisateurs de proposer, rechercher et réserver des trajets en toute simplicité. Elle vise à faciliter le partage de trajets entre particuliers, optimiser les déplacements et réduire l'empreinte carbone.",
  },
];

export const works = raw.map((w, i) => ({
  ...w,
  id: w.projectLink,
  index: String(i + 1).padStart(2, "0"),
  githubLink: w.githubLink && !w.githubLink.includes(PLACEHOLDER) ? w.githubLink : null,
}));
