// Pixel-art dusk scene drawn behind the portfolio sections. The page reads
// like one tall painting: cherry blossoms overhanging the top, a banded
// sunset sky through the middle, Mt Fuji and a hazy city on the horizon,
// then a quiet street with a utility pole, a tiled-roof house and a
// glowing vending machine at the very bottom.
// Drawn once per size into a low-res canvas and scaled up with crisp pixels.

const PX = 4; // screen pixels per art pixel

// Sky from top of the page down to the horizon.
const SKY = [
    [0.0, [44, 46, 86]],
    [0.3, [72, 66, 118]],
    [0.55, [128, 88, 138]],
    [0.75, [196, 112, 128]],
    [0.9, [234, 140, 110]],
    [1.0, [246, 180, 122]],
];

const C = {
    star: "#e8dcff",
    cloud: "#d98a9a",
    cloudHi: "#f2b0a0",
    cloudLo: "#a86a8e",
    fuji: "#5b5d8e",
    fujiShade: "#4a4b7a",
    snow: "#f3ecf6",
    snowShade: "#c9c2e0",
    city: "#6a6290",
    cityFar: "#8a7aa0",
    cityWin: "#ffc58a",
    trees: "#2f3456",
    treesHi: "#3d4368",
    bark: "#2a1f2e",
    barkHi: "#463446",
    petal: "#c47396",
    blossom: "#b05a80",
    blossomHi: "#d4869f",
    blossomLo: "#8c4470",
    blossomDeep: "#5e2c52",
    pole: "#2a2436",
    poleHi: "#4a4058",
    wire: "#241e30",
    lamp: "#ffe2a8",
    roof: "#353a56",
    roofHi: "#55608a",
    roofEdge: "#232740",
    wall: "#4a3e52",
    wallDark: "#3a3044",
    lattice: "#2a2030",
    glow: "#ffb070",
    glowHi: "#ffd9a0",
    awning: "#c8424a",
    road: "#3e3c5e",
    roadHi: "#4c4a70",
    kerb: "#5e5a80",
    vend: "#3a2438",
    vendEdge: "#1f1420",
};

function mulberry32(seed) {
    return () => {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function mountDuskBackdrop(host, { containerWidth = 1080, groundHeight = 44 } = {}) {
    if (!host) return;

    const canvas = document.createElement("canvas");
    canvas.className = "alley-backdrop";
    canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);

    const ctx = canvas.getContext("2d");
    let lastKey = "";

    const draw = () => {
        const W = Math.ceil(host.clientWidth / PX);
        const H = Math.ceil(host.clientHeight / PX);
        const key = `${W}x${H}`;
        if (key === lastKey || W < 2 || H < 2) return;
        lastKey = key;

        canvas.width = W;
        canvas.height = H;
        ctx.imageSmoothingEnabled = false;

        const rand = mulberry32(4071);
        const content = Math.min(W, Math.ceil(containerWidth / PX) + 8);
        const side = Math.max(W < 200 ? 6 : 16, Math.floor((W - content) / 2) + 2);
        const groundTop = H - groundHeight;
        const horizon = groundTop - 34; // where the sky meets the far city

        drawSky(ctx, W, horizon + 20);
        drawStars(ctx, W, horizon * 0.25, rand);
        drawClouds(ctx, W, horizon, side, rand);
        drawBirds(ctx, Math.round(W * 0.72), Math.round(horizon * 0.82), rand);
        drawFuji(ctx, Math.round(W * 0.66), horizon, Math.min(150, Math.round(W * 0.42)));
        drawCity(ctx, W, horizon, rand);
        drawTreeline(ctx, W, horizon + 10, groundTop, rand);
        drawPoleAndWires(ctx, W, side, horizon, groundTop);
        drawHouse(ctx, W, side, groundTop, rand);
        drawSakura(ctx, side, W, H, rand);
        drawGround(ctx, W, H, groundTop, side, rand);
        drawPetals(ctx, W, groundTop, side, rand);
    };

    let raf = 0;
    const schedule = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
    };

    new ResizeObserver(schedule).observe(host);
    window.addEventListener("load", schedule);
    document.fonts?.ready?.then(schedule);
    schedule();
}

/* ---------- helpers ---------- */

function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function rgb([r, g, b]) {
    return `rgb(${r | 0},${g | 0},${b | 0})`;
}

function skyAt(t) {
    for (let i = 1; i < SKY.length; i++) {
        const [t1, c1] = SKY[i];
        const [t0, c0] = SKY[i - 1];
        if (t <= t1) {
            const k = (t - t0) / (t1 - t0);
            return c0.map((v, j) => v + (c1[j] - v) * k);
        }
    }
    return SKY[SKY.length - 1][1];
}

// Soft round light, the one smooth thing on top of the pixel art.
function glow(ctx, x, y, r, rgbStr, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgbStr},${alpha})`);
    g.addColorStop(1, `rgba(${rgbStr},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// A chunky pixel blob: rows of varying width, like a hand-placed cluster.
function blob(ctx, cx, cy, r, color, rand) {
    for (let dy = -r; dy <= r; dy++) {
        const half = Math.round(Math.sqrt(r * r - dy * dy) + (rand() - 0.5) * 2);
        if (half > 0) rect(ctx, cx - half, cy + dy, half * 2, 1, color);
    }
}

/* ---------- layers ---------- */

function drawSky(ctx, W, h) {
    // Banded like a pixel painting, with a checker dither between bands.
    const bands = Math.max(10, Math.round(h / 22));
    const bandH = h / bands;
    const colors = Array.from({ length: bands }, (_, i) => rgb(skyAt((i + 0.5) / bands)));

    for (let i = 0; i < bands; i++) {
        const y0 = Math.floor(i * bandH);
        const y1 = Math.floor((i + 1) * bandH);
        rect(ctx, 0, y0, W, y1 - y0, colors[i]);
        if (i === 0) continue;
        ctx.fillStyle = colors[i - 1];
        for (let x = 0; x < W; x++) {
            if (x % 2 === 0) ctx.fillRect(x, y0, 1, 1);
            if (x % 4 === 1) ctx.fillRect(x, y0 + 1, 1, 1);
            if (x % 8 === 3) ctx.fillRect(x, y0 + 2, 1, 1);
        }
    }

    // Warm bloom where the sun has just set behind the mountain.
    glow(ctx, W * 0.66, h - 20, Math.max(80, W * 0.45), "255,190,130", 0.35);
}

function drawStars(ctx, W, maxY, rand) {
    const n = Math.round((W * maxY) / 400);
    for (let i = 0; i < n; i++) {
        const x = Math.floor(rand() * W);
        const y = Math.floor(rand() * maxY);
        ctx.globalAlpha = 0.25 + rand() * 0.45;
        rect(ctx, x, y, 1, 1, C.star);
        if (rand() < 0.025) {
            rect(ctx, x - 1, y, 3, 1, C.star);
            rect(ctx, x, y - 1, 1, 3, C.star);
        }
    }
    ctx.globalAlpha = 1;
}

function drawClouds(ctx, W, horizon, side, rand) {
    // Long thin streaks, mostly in the lower sky like a summer dusk.
    const count = Math.round(horizon / 60);
    for (let i = 0; i < count; i++) {
        const y = Math.round(horizon * (0.35 + rand() * 0.6));
        const w = 30 + Math.floor(rand() * 70);
        // Favour the margins so the middle column stays calm.
        const onLeft = rand() < 0.5;
        const x = onLeft ? Math.floor(rand() * (side + 30)) - w * 0.4 : W - side - 30 + Math.floor(rand() * (side + 30)) - w * 0.6;
        rect(ctx, x + 4, y - 2, w * 0.6, 1, C.cloudHi);
        rect(ctx, x, y - 1, w, 2, C.cloud);
        rect(ctx, x + 6, y + 1, w - 10, 1, C.cloudLo);
        if (rand() < 0.5) rect(ctx, x + w * 0.3, y - 4, w * 0.4, 2, C.cloud);
    }
}

function drawBirds(ctx, x, y, rand) {
    for (let i = 0; i < 7; i++) {
        const bx = x + Math.floor(rand() * 50) - 25;
        const by = y + Math.floor(rand() * 24) - 12;
        rect(ctx, bx - 1, by, 1, 1, C.bark);
        rect(ctx, bx + 1, by, 1, 1, C.bark);
        rect(ctx, bx, by + 1, 1, 1, C.bark);
    }
}

function drawFuji(ctx, cx, base, halfW) {
    const peakH = Math.round(halfW * 0.46);
    const capH = Math.round(peakH * 0.32);
    const top = base - peakH;
    const flat = Math.max(4, Math.round(halfW * 0.08)); // flat crater top

    for (let y = top; y <= base; y++) {
        const t = (y - top) / peakH;
        // concave slopes: steep near the top, spreading at the base
        const half = flat + (halfW - flat) * Math.pow(t, 1.6);
        rect(ctx, cx - half, y, half * 2, 1, C.fuji);
        rect(ctx, cx + half * 0.25, y, half * 0.75, 1, C.fujiShade);
    }

    // Snow cap with ragged streaks running down the ridges.
    for (let y = top; y <= top + capH; y++) {
        const t = (y - top) / peakH;
        const half = flat + (halfW - flat) * Math.pow(t, 1.6);
        rect(ctx, cx - half, y, half * 2, 1, C.snow);
        rect(ctx, cx + half * 0.3, y, half * 0.7, 1, C.snowShade);
    }
    const capHalf = flat + (halfW - flat) * Math.pow(capH / peakH, 1.6);
    for (let i = -4; i <= 4; i++) {
        const sx = cx + (i / 4) * capHalf * 0.9;
        const len = 1 + ((i * 7 + 11) % 3);
        rect(ctx, sx, top + capH, 1, len, i > 0 ? C.snowShade : C.snow);
    }
}

function drawCity(ctx, W, horizon, rand) {
    // Two hazy rows of blocks along the horizon.
    for (const [color, minH, maxH, winChance] of [
        [C.cityFar, 4, 12, 0.04],
        [C.city, 3, 16, 0.12],
    ]) {
        let x = 0;
        while (x < W) {
            const w = 4 + Math.floor(rand() * 10);
            const h = minH + Math.floor(rand() * (maxH - minH));
            rect(ctx, x, horizon - h, w, h + 12, color);
            if (rand() < 0.15) rect(ctx, x + 2, horizon - h - 3, 1, 3, color); // antenna
            for (let wy = horizon - h + 2; wy < horizon + 8; wy += 3) {
                for (let wx = x + 1; wx < x + w - 1; wx += 2) {
                    if (rand() < winChance) rect(ctx, wx, wy, 1, 1, C.cityWin);
                }
            }
            x += w;
        }
    }
    // Haze line where the city meets the glow
    ctx.globalAlpha = 0.25;
    rect(ctx, 0, horizon - 2, W, 3, "#ffc8a0");
    ctx.globalAlpha = 1;
}

function drawTreeline(ctx, W, top, bottom, rand) {
    rect(ctx, 0, top + 6, W, bottom - top, C.trees);
    // Lumpy canopy edge
    let x = 0;
    while (x < W) {
        const r = 3 + Math.floor(rand() * 5);
        blob(ctx, x, top + 6, r, C.trees, rand);
        rect(ctx, x - r + 2, top + 6 - r + 1, r, 1, C.treesHi);
        x += r + Math.floor(rand() * 4);
    }
    // Tiled rooftops peeking through the trees
    for (let i = 0; i < Math.round(W / 50); i++) {
        const rx = Math.floor(rand() * W);
        const rw = 14 + Math.floor(rand() * 14);
        const ry = top + 10 + Math.floor(rand() * 6);
        rect(ctx, rx, ry, rw, 2, C.roofHi);
        rect(ctx, rx + 1, ry + 2, rw - 2, 3, C.roof);
        if (rand() < 0.6) rect(ctx, rx + 4, ry + 6, 3, 2, C.cityWin);
    }
}

function drawPoleAndWires(ctx, W, side, horizon, groundTop) {
    const px = Math.max(4, side - 10);
    const poleTop = Math.round(horizon - Math.min(170, horizon * 0.5));

    // Wires sag from the pole across the whole street.
    const wires = [
        [poleTop + 6, poleTop + 30, 10],
        [poleTop + 10, poleTop + 52, 14],
        [poleTop + 16, poleTop + 74, 9],
    ];
    for (const [y1, y2, sag] of wires) {
        for (let x = px; x < W; x++) {
            const t = (x - px) / (W - px);
            const y = y1 + (y2 - y1) * t + 4 * sag * t * (1 - t);
            rect(ctx, x, y, 1, 1, C.wire);
        }
    }

    // Pole
    rect(ctx, px, poleTop, 3, groundTop - poleTop + 4, C.pole);
    rect(ctx, px, poleTop, 1, groundTop - poleTop + 4, C.poleHi);
    // Cross arms and insulators
    for (const y of [poleTop + 6, poleTop + 14]) {
        rect(ctx, px - 6, y, 15, 2, C.pole);
        rect(ctx, px - 5, y - 2, 1, 2, C.snowShade);
        rect(ctx, px + 7, y - 2, 1, 2, C.snowShade);
    }
    // Transformer
    rect(ctx, px + 3, poleTop + 22, 5, 8, C.poleHi);
    rect(ctx, px + 3, poleTop + 22, 5, 1, C.snowShade);
    // Street lamp arm and its pool of light
    const ly = poleTop + 44;
    rect(ctx, px + 3, ly, 10, 1, C.pole);
    rect(ctx, px + 10, ly + 1, 5, 2, C.pole);
    rect(ctx, px + 11, ly + 3, 3, 1, C.lamp);
    glow(ctx, px + 12, ly + 6, 22, "255,226,168", 0.4);
}

function drawHouse(ctx, W, side, groundTop, rand) {
    const w = Math.max(26, side + 4);
    const x = W - w;
    const h1 = 34; // ground floor (shopfront)
    const h2 = 26; // upper floor
    const y1 = groundTop - h1;
    const y2 = y1 - 6 - h2;

    // Upper floor with railing and a lit window
    rect(ctx, x + 4, y2, w - 4, h2, C.wall);
    rect(ctx, x + 4, y2, 1, h2, C.wallDark);
    rect(ctx, x + 8, y2 + 6, Math.min(18, w - 12), 12, C.glow);
    for (let gx = x + 8; gx < x + 8 + Math.min(18, w - 12); gx += 3) rect(ctx, gx, y2 + 6, 1, 12, C.lattice);
    rect(ctx, x + 6, y2 + 18, w - 6, 2, C.lattice);
    for (let gx = x + 6; gx < W; gx += 3) rect(ctx, gx, y2 + 20, 1, 5, C.lattice);

    // Top roof
    roof(ctx, x, y2 - 8, w + 2, 8);
    // Middle eave between floors
    roof(ctx, x - 4, y1 - 6, w + 6, 6);

    // Shopfront: red awning band, glowing lattice doors
    rect(ctx, x, y1, w, h1, C.wallDark);
    rect(ctx, x, y1, w, 3, C.awning);
    const dx = x + 4;
    const dw = w - 6;
    const g = ctx.createLinearGradient(0, y1 + 4, 0, groundTop);
    g.addColorStop(0, C.glowHi);
    g.addColorStop(1, C.glow);
    ctx.fillStyle = g;
    ctx.fillRect(dx, y1 + 5, dw, h1 - 5);
    for (let gx = dx + 1; gx < dx + dw; gx += 2) rect(ctx, gx, y1 + 5, 1, h1 - 5, C.lattice);
    rect(ctx, dx, y1 + 14, dw, 1, C.lattice);
    glow(ctx, dx + dw / 2, groundTop, 30, "255,176,112", 0.3);

    // Vending machine in front of the shop
    const vw = 13;
    const vh = 26;
    const vx = x - vw - 3;
    const vy = groundTop - vh + 2;
    glow(ctx, vx + vw / 2, vy + vh / 2, 24, "255,220,190", 0.25);
    rect(ctx, vx - 1, vy - 1, vw + 2, vh + 2, C.vendEdge);
    rect(ctx, vx, vy, vw, vh, C.vend);
    rect(ctx, vx + 2, vy + 2, 7, 14, "#f7e3c4");
    const cans = ["#e85a5a", "#5aa0e8", "#f0c84a", "#7ac87a", "#ffffff"];
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) rect(ctx, vx + 3 + c * 2, vy + 3 + r * 4, 1, 2, cans[(r * 3 + c + 1) % cans.length]);
        rect(ctx, vx + 2, vy + 6 + r * 4, 7, 1, "#c8ad8e");
    }
    // neon pink and blue strip down the side panel
    rect(ctx, vx + 10, vy + 3, 1, 4, "#ff6ab8");
    rect(ctx, vx + 10, vy + 9, 1, 3, "#6ad0ff");
    rect(ctx, vx + 10, vy + 14, 1, 2, "#ff6ab8");
    rect(ctx, vx + 2, vy + 19, 7, 3, C.vendEdge);

    // Mailbox / meter box beside the door
    rect(ctx, W - 5, groundTop - 12, 4, 10, "#6a6a88");
    rect(ctx, W - 5, groundTop - 12, 4, 1, "#8a8aa8");
    void rand;
}

function roof(ctx, x, y, w, h) {
    rect(ctx, x, y + h, w, 1, C.roofEdge);
    rect(ctx, x, y, w, h, C.roof);
    for (let ty = y + 1; ty < y + h; ty += 2) rect(ctx, x, ty, w, 1, C.roofHi);
    for (let tx = x; tx < x + w; tx += 3) rect(ctx, tx, y, 1, h, C.roofEdge);
    rect(ctx, x - 1, y - 1, w + 2, 1, C.roofEdge);
}

function drawSakura(ctx, side, W, H, rand) {
    // Main tree: trunk rising from the left edge, boughs along the top.
    // Kept to the margin and the strip above the first heading.
    const reach = Math.max(side + 40, Math.round(W * 0.4));
    const boughs = [
        [-6, 150, side * 0.4, 44, 8],
        [side * 0.35, 48, reach * 0.55, 12, 5],
        [reach * 0.45, 14, reach, 6, 3],
        [side * 0.4, 60, side + 18, 74, 3],
        [side * 0.15, 96, side + 4, 116, 3],
    ];
    const clusters = [
        [side * 0.1, 10, 22], [side * 0.6, 4, 18], [reach * 0.38, 2, 14], [reach * 0.58, 8, 12],
        [reach * 0.78, 2, 10], [reach * 0.96, 6, 7],
        [side * 0.25, 40, 20], [side * 0.7, 62, 15], [side + 12, 76, 9],
        [side * 0.2, 92, 15], [side * 0.75, 112, 11], [side * 0.1, 134, 9],
    ];
    tree(ctx, boughs, clusters, rand);

    // A second tree reaching in from the right, partway down the page.
    const ry = Math.round(H * 0.32);
    tree(ctx, [
        [W + 6, ry + 44, W - side * 0.4, ry + 6, 6],
        [W - side * 0.4, ry + 6, W - side - 18, ry + 18, 4],
        [W - side * 0.5, ry + 4, W - side - 6, ry - 18, 3],
    ], [
        [W - 4, ry - 4, 18], [W - side * 0.45, ry - 10, 14], [W - side - 4, ry - 18, 9],
        [W - side - 16, ry + 16, 10], [W - side * 0.6, ry + 16, 12], [W - 8, ry + 26, 12],
    ], rand);
}

function tree(ctx, boughs, clusters, rand) {
    // Each cluster is a cloud of small clumps, so sky and branches show through.
    const clumps = [];
    for (const [cx, cy, r] of clusters) {
        const n = Math.round((r * r) / 7);
        for (let i = 0; i < n; i++) {
            const a = rand() * Math.PI * 2;
            const d = Math.sqrt(rand()) * r;
            clumps.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 2 + Math.floor(rand() * 3)]);
        }
    }
    for (const [x, y, r] of clumps) blob(ctx, x + 1, y + 2, r, C.blossomDeep, rand);
    for (const b of boughs) branch(ctx, ...b);
    for (const [x, y, r] of clumps) if (rand() < 0.8) blob(ctx, x, y, r, rand() < 0.35 ? C.blossomLo : C.blossom, rand);
    for (const [x, y, r] of clumps) if (rand() < 0.5) rect(ctx, x - r + 1, y - r + 1, Math.max(1, r - 1), 1, C.blossomHi);
}

function branch(ctx, x1, y1, x2, y2, thick) {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const w = Math.max(1, Math.round(thick * (1 - t * 0.6)));
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 4;
        rect(ctx, x, y, w, w, C.bark);
        rect(ctx, x, y, w, 1, C.barkHi);
    }
}

function drawGround(ctx, W, H, top, side, rand) {
    // Kerb, footpath, then road
    rect(ctx, 0, top, W, 2, C.kerb);
    rect(ctx, 0, top + 2, W, 8, C.roadHi);
    for (let x = 0; x < W; x += 12) rect(ctx, x, top + 2, 1, 8, C.road);
    rect(ctx, 0, top + 10, W, H - top - 10, C.road);
    // faded lane line
    for (let x = 6; x < W; x += 18) rect(ctx, x, top + 24, 9, 1, "#6a6890");
    // drain cover
    rect(ctx, Math.round(W * 0.4), top + 5, 6, 3, "#33314e");
    // light pooling from the shop and the lamp
    const pool = ctx.createLinearGradient(0, top, 0, H);
    pool.addColorStop(0, "rgba(255,180,120,0.18)");
    pool.addColorStop(1, "rgba(255,180,120,0)");
    ctx.fillStyle = pool;
    ctx.fillRect(0, top, W, H - top);
    void side;
    void rand;
}

function drawPetals(ctx, W, groundTop, side, rand) {
    // Drifting in the air, thickest near the trees...
    // Drifting down and to the right from each tree, thinning with distance.
    const trees = [[0, 40, 220], [W, Math.round(groundTop * 0.32), 160]];
    for (const [tx, ty, n] of trees) {
        for (let i = 0; i < n; i++) {
            const d = Math.pow(rand(), 1.8);
            const x = tx === 0 ? Math.floor(rand() * (side + 120) * (0.4 + d)) : W - Math.floor(rand() * (side + 80) * (0.4 + d));
            const y = ty + Math.floor(d * 320 * (0.3 + rand()));
            if (y < groundTop) rect(ctx, x, y, rand() < 0.3 ? 2 : 1, 1, rand() < 0.5 ? C.petal : C.blossomHi);
        }
    }
    // ...and gathered on the street
    for (let i = 0; i < W * 0.7; i++) {
        const x = Math.floor(rand() * W);
        // most settle along the kerb and footpath
        const y = groundTop + 2 + Math.floor(Math.pow(rand(), 2.2) * 40);
        ctx.globalAlpha = 0.6 + rand() * 0.4;
        rect(ctx, x, y, rand() < 0.4 ? 2 : 1, 1, C.petal);
    }
    ctx.globalAlpha = 1;
}
