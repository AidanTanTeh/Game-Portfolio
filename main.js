import './style.css'
import { inject } from '@vercel/analytics';
import { Vector2 } from './src/Vector2';
import { GameLoop } from "./src/GameLoop";
import { Input } from './src/Input';
import { gridCells } from './src/helpers/grid';
import { GameObject } from './src/GameObject';
import { Hero } from './src/objects/Hero/Hero';
import { Camera } from './src/Camera';
import { Ground } from './src/objects/Ground/Ground';
import { FLOOR_Y } from './src/world/worldConstants';
import { DEBUG } from './src/debug';
import { Gun } from './src/objects/Gun/Gun';
import { Mouse } from './src/Mouse';
import { drawReticle } from './src/ui/reticle';
import { Bullet } from './src/objects/Bullet/Bullet';
import { events } from './src/Events';
import { Box } from './src/objects/Box/Box';
import { Explosion } from './src/objects/Effects/Explosion';
import { Billboard } from './src/objects/Billboard/Billboard';
import { PORTFOLIO_SECTIONS } from './src/portfolioSections';
import { getSectionById } from './src/helpers/billboardSections';
import { Sky } from "./src/objects/Sky/Sky";
import { SunMoon } from './src/objects/SunMoon/SunMoon';
import { WORLD_MAX_X, WORLD_MIN_X } from './src/world/worldConstants';
import { Buildings } from './src/objects/Buildings/Buildings';
import { Sign } from './src/objects/Sign/Sign';
import { PauseManager } from './src/game/PauseManager';
import { SignModal } from './src/ui/SignModal';
import { PortfolioSummary } from './src/ui/PortfolioSummary';
import { PipeModal } from './src/ui/PipeModal';
import { Pipe } from './src/objects/Pipe/Pipe';
import { mountDuskBackdrop } from './src/ui/duskBackdrop';

// Vercel Web Analytics: page views (no-op in dev; only reports on Vercel deployments)
inject();

// Grabbing the canvas to draw to
const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const body = document.body;

// Always open on the hero: stop the browser restoring the old scroll
// position on refresh, and drop any #section left in the URL.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
window.scrollTo(0, 0);

// Site mode: portfolio page with the game world idling behind the hero.
// Game mode: canvas goes full screen and the player takes control.
let mode = "site";
const isPlaying = () => mode === "game";

// Touch / small screens get the portfolio only
const desktopQuery = window.matchMedia("(pointer: fine) and (min-width: 900px)");
const syncDesktop = () => body.classList.toggle("no-game", !desktopQuery.matches);
syncDesktop();
desktopQuery.addEventListener?.("change", syncDesktop);

// Add background for game
const sky = new Sky();
const sunMoon = new SunMoon();
const buildings = new Buildings();

// Establish the root scene
const mainScene = new GameObject({
    position: new Vector2(0, 0)
});

// Add an Input class to the main scene
mainScene.input = new Input({ isActive: isPlaying });

// Add mouse
const mouse = new Mouse(canvas);
mainScene.mouse = mouse;

// Add pause manager
const pauseManager = new PauseManager({
    input: mainScene.input,
    mouse,
    canvas
});

// Add sign modal
const signModal = new SignModal({
    pauseManager
});

// Add pipe modal
const pipeModal = new PipeModal({ pauseManager });


// Portfolio page content, counters and play buttons
const portfolio = new PortfolioSummary({ onPlay: () => enterGame() });
mountDuskBackdrop(document.querySelector(".site-main"));

const controlsHint = document.getElementById("controls-hint");
const hud = document.querySelector(".game-hud");
let hintTimer = null;
let lastFocus = null;

// Set once the hero goes down the pipe; coming back to the game then
// re-opens the end-of-level choices.
let levelComplete = false;

function enterGame() {
    if (isPlaying() || body.classList.contains("no-game")) return;

    mode = "game";
    lastFocus = document.activeElement;
    body.classList.remove("mode-site");
    body.classList.add("mode-game");
    hud?.setAttribute("aria-hidden", "false");

    mainScene.input.reset();
    pauseManager.setPaused(false);
    canvas.focus?.();

    if (levelComplete) {
        pipeModal.show();
        return;
    }

    // Show the controls briefly
    controlsHint?.classList.add("is-visible");
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => controlsHint?.classList.remove("is-visible"), 6000);
}

function exitGame({ scrollTo } = {}) {
    if (!isPlaying()) return;

    signModal.hide({ resume: false });
    pipeModal.hide();
    pauseManager.setPaused(true);
    mainScene.input.reset();

    mode = "site";
    body.classList.remove("mode-game");
    body.classList.add("mode-site");
    hud?.setAttribute("aria-hidden", "true");

    // Resume the idle tour from wherever the player got to
    tourX = hero.position.x;

    if (scrollTo) {
        document.querySelector(scrollTo)?.scrollIntoView({ behavior: "smooth" });
    } else {
        lastFocus?.focus?.({ preventScroll: true });
    }
}

events.on("EXIT_GAME", mainScene, (opts) => exitGame(opts));

// Pipe ending: "Play again" sends the hero back to the start
events.on("RESTART_GAME", mainScene, () => {
    levelComplete = false;
    pipe.reset();
    hero.respawn(WORLD_MIN_X, FLOOR_Y - 200);
    mainScene.input.reset();
    pauseManager.setPaused(false);
});
document.getElementById("btn-exit-game")?.addEventListener("click", () => exitGame());

// Q leaves the game. Esc is avoided for this because browsers reserve it
// for leaving full-screen mode, which pages can't block. Esc still closes
// pop-ups.
document.addEventListener("keydown", (e) => {
    if (e.code === "Escape") {
        if (portfolio.isSecretOpen?.()) return portfolio.closeSecret();
        if (isPlaying() && signModal.isOpen) return signModal.hide();
        return;
    }

    if (e.code === "KeyQ" && isPlaying() && !e.metaKey && !e.ctrlKey) {
        if (signModal.isOpen) return signModal.hide();
        exitGame(pipeModal.isOpen ? { scrollTo: "#about" } : undefined);
    }
});

pauseManager.setPaused(true);

// Add camera
const camera = new Camera();
mainScene.addChild(camera);
mainScene.camera = camera;

// Add ground
const ground = new Ground();
mainScene.addChild(ground);

// Add player
const hero = new Hero(WORLD_MIN_X, FLOOR_Y - 200);
mainScene.addChild(hero);
mainScene.hero = hero;

// Add gun
const gun = new Gun(gridCells(6), FLOOR_Y);
mainScene.addChild(gun);

// Add sign
const sign = new Sign(gridCells(3), FLOOR_Y);
mainScene.addChild(sign);

// Add pipe
const pipe = new Pipe(WORLD_MAX_X - gridCells(4), FLOOR_Y);
mainScene.addChild(pipe);

// Add bullets
events.on("SPAWN_BULLET", mainScene, ({ position, velocity }) => {
    mainScene.addChild(
        new Bullet({
            position,
            velocity,
            lifeMs: 900,
        })
    )
});

// Add billboard / boxes
const revealed = new Set();

PORTFOLIO_SECTIONS.forEach((section) => {
    const box = new Box(section.triggerX, section.boxY ?? (FLOOR_Y - 40), section.id);
    mainScene.addChild(box);
});

events.on("BOX_EXPLODE", mainScene, ({ x, y, sectionId }) => {
    // Prevent duplicates
    if (revealed.has(sectionId)) return;
    revealed.add(sectionId);
    portfolio.markFound(sectionId);
    
    // Add explosion
    mainScene.addChild(new Explosion(x, y, "#ffcc00"));

    // Add billboard
    const section = getSectionById(sectionId);
    if (!section) return;

    const ox = section.billboardOffset?.x ?? -110;
    const oy = section.billboardOffset?.y ?? -80;

    const bb = new Billboard(Math.round(x + ox), Math.round(y + oy));
    bb.title = section.title;
    bb.content = section.content;

    bb.imageKey = section.imageKey;

    mainScene.addChild(bb);
});

// Sign triggers tutorial
events.on("SHOW_TUTORIAL", mainScene, () => {
    signModal.show();
});

// Pipe found
events.on("PIPE_FOUND", mainScene, () => {
    levelComplete = true;
    if (!isPlaying()) return; // left the game during the pipe animation
    pipeModal.show();
});


// Idle "tour": while on the portfolio page the camera drifts along the
// street from day to night behind the hero text, without moving the player.
const TOUR_SPEED = 0.035; // world px per ms
const TOUR_START = 0;
const TOUR_END = WORLD_MAX_X - 160;
let tourX = WORLD_MAX_X * 0.28; // open on sunset

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Skip drawing when the hero banner is scrolled out of view
let heroVisible = true;
const heroEl = document.getElementById("top");
if (heroEl && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
    }).observe(heroEl);
}

// Establish update and draw loops
const update = (delta) => {
    mouse.updateWorld(camera);

    if (!isPlaying()) {
        if (heroVisible) {
            if (!reduceMotion.matches) {
                tourX += delta * TOUR_SPEED;
                if (tourX > TOUR_END) tourX = TOUR_START;
            }
            events.emit("TOUR_POSITION", { x: tourX, y: 0 });
            sky.step(delta);
            sunMoon.step(delta);
            buildings.step(delta);
        }
        mainScene.input.clearFrameInputs();
        mouse.clearFrameInputs();
        return;
    }

    if (pauseManager.isPaused) {
        // Don’t step the scene
        mainScene.input.clearFrameInputs();
        mouse.clearFrameInputs();
        return;
    }

    mainScene.stepEntry(delta, mainScene);
    sky.step(delta);
    sunMoon.step(delta);
    buildings.step(delta);

    mainScene.input.clearFrameInputs();
    mouse.clearFrameInputs();
};

const draw = () => {
    if (!isPlaying() && !heroVisible) return;

    const W = ctx.canvas.width;
    const H = ctx.canvas.height;

    // Clear anything stale
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    sky.draw(ctx, camera.position.x);
    sunMoon.draw(ctx, W, H);
    buildings.draw(ctx, camera.position.x);

    ctx.save();

    // Offset by camera position
    ctx.translate(camera.position.x, camera.position.y);
    
    // Draw objects in the mounted scene
    mainScene.draw(ctx, 0, 0);

    // FOR DEBUGGING: floor line
    if (DEBUG) {
        ctx.fillStyle = "lime";
        ctx.fillRect(-10000, FLOOR_Y, 20000, 1);
    }

    // Restore to original state
    ctx.restore();

    // Draw mouse reticle
    if (!pauseManager.isPaused && hero.hasGun) drawReticle(ctx, mouse);
}

// Start the game!
const gameLoop = new GameLoop(update, draw)
gameLoop.start();
// Dev-only handle for testing from the console (stripped from production builds)
if (import.meta.env.DEV) window.__game = { hero, pipe, events };
