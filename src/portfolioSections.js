import { gridCells } from "./helpers/grid";
import { FLOOR_Y } from "./world/worldConstants";

// Contact links, shared by the hero, contact section and footer
export const LINKS = {
    email: "aidan.eshin2024@gmail.com",
    linkedin: "https://www.linkedin.com/in/aidantanteh",
    github: "https://github.com/AidanTanTeh",
    source: "https://github.com/AidanTanTeh/Game-Portfolio",
};

// One entry per in-game box. `content` is what the billboard shows in the
// game; `site` is the matching copy on the portfolio page.
export const PORTFOLIO_SECTIONS = [
    {
        id: "intro",
        title: "INTRODUCTION",
        content: "Hi, I'm Aidan! I'm a Computer Science student at UNSW who builds web and mobile apps. This whole portfolio is a game I built from scratch.",
        triggerX: gridCells(13), // where the box is in the world
        boxY: FLOOR_Y - 50,
        billboardOffset: { x: -110, y: -80 },
        imageKey: "bbIntro",
    },

    {
        id: "about",
        title: "ABOUT ME",
        content: "Computer Science student at UNSW (WAM 77), looking for software engineering internships. Plan B: best McDonald's worker of all time.",
        site: "I'm a Computer Science student at UNSW in Sydney. I like building things people actually use: my society's website, a meetup planner, a running app, and tools that make my own degree easier. I'm looking for software engineering internships where I can ship real features and learn from a strong team.",
        triggerX: gridCells(43),
        boxY: FLOOR_Y - 50,
        billboardOffset: { x: -110, y: -80 },
        imageKey: "bbAbout",
    },

    {
        id: "projects",
        title: "RECENT PROJECTS",
        content: "Redline: a tool that attacks LLM apps with prompt injections to find data leaks before real attackers do. More projects on the portfolio page!",
        triggerX: gridCells(73),
        boxY: FLOOR_Y - 50,
        billboardOffset: { x: -110, y: -80 },
        imageKey: "bbProjects",
    },

    {
        id: "hobbies",
        title: "HOBBIES",
        content: "Off the keyboard I'm into bouldering and playing the guitar. Ask me about either!",
        site: "Away from the keyboard I'm usually bouldering, working out problems on the wall, or playing guitar.",
        triggerX: gridCells(103),
        boxY: FLOOR_Y - 50,
        billboardOffset: { x: -110, y: -80 },
        imageKey: "bbHobbies",
    },

    {
        id: "games",
        title: "GAMES",
        content: "I grew up on Street Fighter, Mario, Pokemon and Metal Slug. Stardew Valley and Metal Slug inspired this game. Thanks for playing!",
        site: "I grew up loving retro games like Street Fighter, Mario, Pokémon and Metal Slug. Pixel-art games like Stardew Valley and Metal Slug inspired me to make my own run-and-gun game, so I built one and made it part of my portfolio.",
        triggerX: gridCells(133),
        boxY: FLOOR_Y - 50,
        billboardOffset: { x: -110, y: -80 },
        imageKey: "bbGames",
    },
];

// Project cards on the portfolio page, newest first (descriptions follow the resume).
// "This website" stays last as the full-width showcase card.
export const PROJECTS = [
    {
        title: "Redline",
        kind: "LLM security testing tool",
        date: "Dec 2026",
        description: "Prompt-injection and data-leak red-teaming for LLM apps and agents. It runs 36 attacks mapped to the OWASP Top 10 for LLM Applications, reports the attack success rate with a confidence interval, and can fail a CI build when it's over a limit. Ships as a CLI and a GitHub Action.",
        tags: ["Python", "LLM evaluation", "GitHub Actions"],
        links: [{ label: "View source", href: "https://github.com/AidanTanTeh/redline" }],
    },
    {
        title: "UNSW MSO website",
        kind: "Club website, live",
        date: "July 2026",
        description: "Rebuilt the society's website in Next.js, moving it off Wix and saving about AUD $660 a year in hosting. It has a live merch store on the Square Payments API, with idempotency keys to prevent double charges, and a Three.js gallery that shows past events as cards on a draggable 3D sphere.",
        tags: ["Next.js", "TypeScript", "Three.js", "Square API"],
        links: [
            { label: "Visit site", href: "https://www.unswmso.com" },
            { label: "View source", href: "https://github.com/unsw-mso/website" },
        ],
    },
    {
        title: "Rendezvous",
        kind: "Group meetup planner, team of 5",
        date: "May 2026",
        description: "Finds the fairest place for a group to meet. I worked on a venue-ranking algorithm that scores 30+ venues on travel fairness using Mapbox isochrones and Turf.js, and a 4-tier transit routing fallback across TfNSW, HERE, Targomo and Mapbox. Secured with JWT cookies, bcrypt, rate limiting and a nonce-based CSP.",
        tags: ["Next.js", "TypeScript", "MongoDB", "Mapbox GL JS", "Targomo API"],
        links: [{ label: "View source", href: "https://github.com/devsoc-unsw/trainee-demeter-26t1" }],
    },
    {
        title: "SnapFit",
        kind: "nwHacks 2026, team lead",
        date: "Jan 2026",
        description: "A social running app I built with a team of 4 at nwHacks 2026. It tracks runs with real-time GPS, calculating distance and pace with the Haversine formula and filtering out noisy location readings.",
        tags: ["React Native", "Expo", "TypeScript"],
        links: [{ label: "View source", href: "https://github.com/AidanTanTeh/nwHacks" }],
    },
    {
        title: "CSEasy",
        kind: "Student dashboard",
        date: "Sept 2025",
        description: "A dashboard that brings deadlines, announcements and grades from every UNSW course into one place. It uses Google Genkit with Zod-validated schemas to generate prioritised study plans.",
        tags: ["Next.js", "TypeScript", "Tailwind CSS", "Genkit"],
        links: [{ label: "View source", href: "https://github.com/castironpan/CSEasy" }],
    },
    {
        title: "This website",
        kind: "Browser game",
        featured: true,
        description: "A run-and-gun side-scroller that doubles as my portfolio, built without a game engine. It has a fixed-timestep game loop, sprite-sheet animation, gravity and jump physics, and a parallax sky that turns from day to night as you walk.",
        tags: ["JavaScript", "Canvas API", "Vite", "GitHub Actions"],
        links: [{ label: "View source", href: LINKS.source }],
        play: true,
    },
];

export const EXPERIENCE = [
    {
        role: "IT Director",
        org: "UNSW MSO",
        dates: "Sept 2025 – Oct 2026",
        points: [
            "Built the society website, newsletter landing page and an automated sign-up pipeline from Rubric event registrations to the mailing list, so 1,400+ members no longer had to be subscribed by hand.",
            "Ran technical workshops on programming fundamentals and web development for 50+ students.",
        ],
    },
    {
        role: "Trainee",
        org: "DevSoc Training Program, UNSW",
        dates: "Feb 2026 – May 2026",
        points: [
            "Selective, team-based software engineering program with weekly industry-style sprints covering JavaScript, React, CSS, databases and Figma.",
            "Designed, built and deployed full-stack web apps in a team of 5, including Rendezvous.",
        ],
    },
];
