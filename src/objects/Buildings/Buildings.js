import { events } from "../../Events";
import { clamp01 } from "../../helpers/clamp01";
import { WORLD_MAX_X } from "../../world/worldConstants";

// Small seeded RNG so the skyline is the same on every load
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Palette pulled from a Tokyo-at-sunset street
const BODY_COLORS = ["#8a5d5a", "#a06f5f", "#6e4f5e", "#b98a6e", "#5d4a5c", "#c99a7a", "#7c5866"];
const SIGN_COLORS = [
  { bg: "#d8343a", fg: "#f5e6c8" },
  { bg: "#f5e6c8", fg: "#d8343a" },
  { bg: "#2f8f8a", fg: "#f5e6c8" },
  { bg: "#f5d33a", fg: "#3a2433" },
  { bg: "#3a2433", fg: "#f5d33a" },
];
const SIGN_WORDS = ["ラーメン", "カラオケ", "ゲーム", "カフェ", "ホテル", "すし", "本屋", "電気", "居酒屋"];

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function buildNearPattern(width) {
  const rng = mulberry32(7);
  const buildings = [];
  let x = 0;
  let i = 0;

  while (x < width - 30) {
    const w = 30 + Math.floor(rng() * 34);
    const h = 46 + Math.floor(rng() * 74);
    const b = {
      x,
      w,
      h,
      body: pick(rng, BODY_COLORS),
      // per-window lit flags, generated once
      seed: Math.floor(rng() * 1e6),
    };

    // The UNSW building stays as a nod to uni
    if (i === 1) {
      b.w = 64;
      b.h = 92;
      b.body = "#b9a99a";
      b.label = "UNSW";
    } else {
      if (rng() < 0.55) {
        const sign = pick(rng, SIGN_COLORS);
        const word = pick(rng, SIGN_WORDS);
        b.vSign = {
          ...sign,
          word,
          side: rng() < 0.5 ? "left" : "right",
          top: 10 + Math.floor(rng() * 14),
        };
      }
      if (rng() < 0.35) {
        b.roofBoard = { ...pick(rng, SIGN_COLORS), w: Math.max(18, Math.floor(w * 0.7)) };
      }
      if (rng() < 0.3) b.antenna = true;
    }

    buildings.push(b);
    x += w + 2 + Math.floor(rng() * 6);
    i++;
  }

  return buildings;
}

function buildFarPattern(width) {
  const rng = mulberry32(42);
  const out = [];
  let x = 0;
  while (x < width) {
    const w = 18 + Math.floor(rng() * 30);
    out.push({ x, w, h: 60 + Math.floor(rng() * 70) });
    x += w;
  }
  return out;
}

export class Buildings {
  constructor() {
    this.nearParallax = 0.22;
    this.farParallax = 0.1;
    this.trackParallax = 0.3;

    this.horizonYRatio = 160 / 180; // sits on the kerb (FLOOR_Y)

    this.nearWidth = 640;
    this.farWidth = 420;
    this.near = buildNearPattern(this.nearWidth);
    this.far = buildFarPattern(this.farWidth);

    this.time = 0;
    this.progress = 0;
    this.progressSmooth = 0;

    const track = (pos) => {
      this.progress = clamp01(pos.x / WORLD_MAX_X);
    };
    events.on("HERO_POSITION", this, track);
    events.on("TOUR_POSITION", this, track);
  }

  step(delta) {
    this.time += delta;
  }

  draw(ctx, cameraX) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const worldLeft = -cameraX;
    const horizonY = Math.floor(H * this.horizonYRatio);

    this.progressSmooth += (this.progress - this.progressSmooth) * 0.06;
    const night = this.progressSmooth; // 0 = late afternoon, 1 = night

    ctx.save();
    this.drawFar(ctx, W, horizonY, worldLeft, night);
    this.drawNear(ctx, W, horizonY, worldLeft, night);
    this.drawTrain(ctx, W, horizonY, worldLeft, night);
    ctx.restore();
  }

  drawFar(ctx, W, horizonY, worldLeft, night) {
    const off = mod(worldLeft * this.farParallax, this.farWidth);
    // hazy mauve silhouettes that darken at night
    ctx.fillStyle = night < 0.6 ? "rgba(150, 95, 120, 0.55)" : "rgba(55, 35, 75, 0.75)";
    for (let cx = -this.farWidth; cx < W + this.farWidth; cx += this.farWidth) {
      for (const b of this.far) {
        const sx = Math.round(cx - off + b.x);
        ctx.fillRect(sx, horizonY - b.h, b.w, b.h);
      }
    }
  }

  drawNear(ctx, W, horizonY, worldLeft, night) {
    const off = mod(worldLeft * this.nearParallax, this.nearWidth);
    const litChance = 0.18 + night * 0.5;

    for (let cx = -this.nearWidth; cx < W + this.nearWidth; cx += this.nearWidth) {
      for (const b of this.near) {
        const sx = Math.round(cx - off + b.x);
        if (sx > W + 20 || sx + b.w < -20) continue;
        const sy = horizonY - b.h;

        // Body + darker side for depth
        ctx.fillStyle = b.body;
        ctx.fillRect(sx, sy, b.w, b.h);
        ctx.fillStyle = "rgba(40, 20, 40, 0.28)";
        ctx.fillRect(sx + b.w - 4, sy, 4, b.h);
        ctx.fillStyle = "rgba(255, 210, 170, 0.18)";
        ctx.fillRect(sx, sy, b.w, 2);

        // Windows
        const rng = mulberry32(b.seed);
        const startY = b.label ? sy + 22 : sy + 8;
        for (let yy = startY; yy < horizonY - 6; yy += 7) {
          for (let xx = sx + 4; xx < sx + b.w - 7; xx += 6) {
            const lit = rng() < litChance;
            ctx.fillStyle = lit ? "#ffd27a" : "rgba(45, 25, 45, 0.55)";
            ctx.fillRect(xx, yy, 3, 3);
          }
        }

        if (b.antenna) {
          ctx.fillStyle = "#3a2433";
          ctx.fillRect(sx + 6, sy - 10, 1, 10);
          ctx.fillStyle = night > 0.4 ? "#ff5a4f" : "#3a2433";
          ctx.fillRect(sx + 5, sy - 11, 3, 2);
        }

        if (b.roofBoard) {
          const bw = b.roofBoard.w;
          const bx = sx + Math.floor((b.w - bw) / 2);
          ctx.fillStyle = "#3a2433";
          ctx.fillRect(bx + 3, sy - 4, 1, 4);
          ctx.fillRect(bx + bw - 4, sy - 4, 1, 4);
          ctx.fillStyle = b.roofBoard.bg;
          ctx.fillRect(bx, sy - 14, bw, 10);
          ctx.fillStyle = b.roofBoard.fg;
          ctx.fillRect(bx + 3, sy - 11, bw - 6, 2);
          ctx.fillRect(bx + 3, sy - 8, Math.floor((bw - 6) * 0.6), 2);
        }

        if (b.label) {
          ctx.fillStyle = "#3a2433";
          ctx.fillRect(sx, sy, b.w, 16);
          ctx.fillStyle = "#f5e6c8";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `12px "DotGothic16", "Press Start 2P", monospace`;
          ctx.fillText(b.label, sx + b.w / 2, sy + 8);
        }

        if (b.vSign) this.drawVerticalSign(ctx, sx, sy, b, night);
      }
    }
  }

  drawVerticalSign(ctx, sx, sy, b, night) {
    const s = b.vSign;
    const chars = [...s.word];
    const cell = 9;
    const w = 11;
    const h = chars.length * cell + 4;
    const x = s.side === "left" ? sx - 4 : sx + b.w - 7;
    const y = sy + s.top;

    // Glow at night
    if (night > 0.45) {
      ctx.fillStyle = hexA(s.bg, 0.25 * night);
      ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    }

    ctx.fillStyle = "#2a1a26";
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = s.bg;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = s.fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `8px "DotGothic16", monospace`;
    chars.forEach((c, i) => ctx.fillText(c, x + w / 2, y + 2 + i * cell));
  }

  drawTrain(ctx, W, horizonY, worldLeft, night) {
    const trackY = horizonY - 30;

    // Elevated track: beam + pillars (parallax with the street)
    const pillarGap = 46;
    const off = mod(worldLeft * this.trackParallax, pillarGap);
    ctx.fillStyle = "#3a2433";
    for (let px = -off - pillarGap; px < W + pillarGap; px += pillarGap) {
      ctx.fillRect(Math.round(px), trackY + 4, 4, horizonY - trackY - 4);
    }

    // Train cars run on their own clock, right to left, every ~30s
    const carW = 52;
    const cars = 5;
    const trainLen = cars * (carW + 2);
    const loop = W + trainLen + 600;
    const tx = Math.round(W - mod(this.time * 0.045, loop) + 20);

    if (tx < W && tx + trainLen > 0) {
      for (let i = 0; i < cars; i++) {
        const cx = tx + i * (carW + 2);
        const cy = trackY - 13;
        ctx.fillStyle = "#cfc6b8"; // body
        ctx.fillRect(cx, cy, carW, 13);
        ctx.fillStyle = "#e86a2b"; // orange line
        ctx.fillRect(cx, cy + 9, carW, 2);
        // windows
        for (let wx = cx + 4; wx < cx + carW - 6; wx += 8) {
          ctx.fillStyle = night > 0.4 ? "#ffe2a0" : "#4a3a4a";
          ctx.fillRect(wx, cy + 3, 5, 4);
        }
        // nose on the lead car
        if (i === 0) {
          ctx.fillStyle = "#e86a2b";
          ctx.fillRect(cx, cy + 2, 2, 7);
          ctx.fillStyle = night > 0.4 ? "#fff3c4" : "#cfc6b8";
          ctx.fillRect(cx, cy + 10, 2, 2);
        }
      }
    }

    // Beam drawn last so it sits over the wheels
    ctx.fillStyle = "#4a2f3e";
    ctx.fillRect(0, trackY, W, 4);
    ctx.fillStyle = "#e86a2b";
    ctx.fillRect(0, trackY + 1, W, 1);
  }
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a.toFixed(3)})`;
}
