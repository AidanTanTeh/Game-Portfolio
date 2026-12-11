// Draws a static night-time skyline (SVG, crisp pixels) above the footer,
// as a bookend to the sunset street in the hero.
export function renderNightSkyline(el) {
    if (!el) return;

    let seed = 11;
    const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };

    const W = 320;
    const H = 48;
    const rects = [];
    const signColors = ["#d8343a", "#2f8f8a", "#f5d33a", "#e86a2b"];

    let x = 0;
    while (x < W) {
        const w = 10 + Math.floor(rand() * 16);
        const h = 14 + Math.floor(rand() * 30);
        const y = H - h;
        rects.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2a1d33"/>`);

        for (let wy = y + 3; wy < H - 2; wy += 4) {
            for (let wx = x + 2; wx < x + w - 2; wx += 3) {
                if (rand() < 0.22) rects.push(`<rect x="${wx}" y="${wy}" width="1" height="1" fill="#ffd27a"/>`);
            }
        }

        if (rand() < 0.3 && h > 22) {
            const c = signColors[Math.floor(rand() * signColors.length)];
            rects.push(`<rect x="${x + w - 3}" y="${y + 3}" width="3" height="10" fill="${c}"/>`);
        }

        x += w + 1;
    }

    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${rects.join("")}</svg>`;
}
