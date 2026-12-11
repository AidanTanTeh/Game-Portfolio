import { GameObject } from "../../GameObject";
import { Vector2 } from "../../Vector2";
import { FLOOR_Y } from "../../world/worldConstants";
import { events } from "../../Events";

export class Pipe extends GameObject {
    constructor(x, y) {
        super({ position: new Vector2(x, y) });

        this.w = 34;
        this.h = 34;

        // Entrance area (top opening)
        this.entranceW = 18;
        this.entranceH = 6;

        this.triggered = false;
        this.drawLayer = 2;
    }

    reset() {
        this.triggered = false;
    }

    step(delta, root) {
        if (this.triggered) return;

        const hero = root?.hero;
        if (!hero) return;
        if (!hero.justLanded) return;

        // Check hero is landing near the pipe top opening
        const pipeCenterX = this.position.x;
        const heroX = hero.position.x;
        const heroY = hero.position.y;

        // Hero lands at FLOOR_Y
        const closeToFloor = Math.abs(heroY - FLOOR_Y) <= 1;
        if (!closeToFloor) return;

        const withinX =
        heroX >= pipeCenterX - this.entranceW / 2 &&
        heroX <= pipeCenterX + this.entranceW / 2;

        if (!withinX) return;

        // Trigger pipe entry
        this.triggered = true;

        const rimH = 10;
        const rimTopY = this.position.y - this.h - rimH + 2;
        const rimBottomY = rimTopY + rimH - 8;
        hero.enterPipe(pipeCenterX, rimBottomY);
        
        setTimeout(() => {
            events.emit("PIPE_FOUND");
        }, 850);
    }

    drawImage(ctx, x, y) {
        const px = Math.round(x);
        const py = Math.round(y);

        const w = this.w;
        const h = this.h;

        this.drawSign(ctx, px, py);

        // Colors
        const dark = "#0a6a2a";
        const mid = "#18a84a";
        const light = "#33d06a";
        const rim = "#1dd65c";

        // Body
        ctx.fillStyle = dark;
        ctx.fillRect(px - w / 2, py - h, w, h);

        // Inner shade
        ctx.fillStyle = mid;
        ctx.fillRect(px - w / 2 + 3, py - h + 3, w - 6, h - 6);

        // Left highlight
        ctx.fillStyle = light;
        ctx.fillRect(px - w / 2 + 3, py - h + 3, 5, h - 6);

        // Rim (top lip)
        const rimH = 10;
        const rimTopY = py - h - rimH + 2;
        const rimBottomY = rimTopY + rimH;

        ctx.fillStyle = rim;
        ctx.fillRect(px - w / 2 - 2, rimTopY, w + 4, rimH);

        // Rim outline-ish
        ctx.fillStyle = dark;
        ctx.fillRect(px - w / 2 - 2, rimTopY, w + 4, 2);
    }

    // Signboard standing to the left of the pipe, arrow pointing at it
    drawSign(ctx, px, py) {
        ctx.save();

        const bw = 72;
        const bh = 26;
        const bx = px - this.w / 2 - 14 - bw; // gap between sign and pipe
        const by = py - 62;

        // Posts down to the footpath
        ctx.fillStyle = "#3a2433";
        ctx.fillRect(bx + 10, by + bh, 3, py - (by + bh));
        ctx.fillRect(bx + bw - 13, by + bh, 3, py - (by + bh));

        // Board with a pixel outline
        ctx.fillStyle = "#3a2433";
        ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
        ctx.fillStyle = "#f5d33a";
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = "#d8343a";
        ctx.fillRect(bx, by, bw, 3);

        // Text
        ctx.fillStyle = "#3a2433";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `9px "DotGothic16", monospace`;
        ctx.fillText("Jump in the", bx + bw / 2, by + 10);
        ctx.fillText("pipe!", bx + bw / 2, by + 19);

        // Bobbing arrow pointing right at the pipe
        const bob = Math.floor(Date.now() / 300) % 2;
        const ax = bx + bw + 3 + bob * 2;
        const ay = by + bh / 2;
        ctx.fillStyle = "#f5d33a";
        ctx.fillRect(ax, ay - 1, 5, 3);
        ctx.fillRect(ax + 5, ay - 4, 2, 9);
        ctx.fillRect(ax + 7, ay - 3, 1, 7);
        ctx.fillRect(ax + 8, ay - 2, 1, 5);
        ctx.fillRect(ax + 9, ay - 1, 1, 3);

        ctx.restore();
    }
}
