import { GameObject } from "../../GameObject";
import { Vector2 } from "../../Vector2";
import { Sprite } from "../../Sprite";
import { resources } from "../../Resource";
import { FLOOR_Y } from "../../world/worldConstants";
import { DEBUG } from "../../debug";

// Pixel row inside ground4.png that represents the walkable surface
const walkableSurfaceY = 125;

export class Ground extends GameObject {
    constructor() {
        super({ position: new Vector2(0, FLOOR_Y - walkableSurfaceY) });

        // Change these depending on image used
        this.tileWidth = 185;
        this.tileHeight = 180;
        this.surfaceOffset = walkableSurfaceY;
    }

    // Tokyo street: kerb, paved footpath, then asphalt with lane markings.
    // Drawn procedurally so it matches the city skyline palette.
    drawImage(ctx, x, y) {
        const canvasWidth = ctx.canvas.width;
        const camX = this.parent?.camera?.position.x ?? 0;
        const worldLeft = -camX;
        const left = Math.floor(worldLeft) - 8;
        const right = left + canvasWidth + 16;
        const top = y + this.surfaceOffset; // == FLOOR_Y

        // Kerb line the hero stands on
        ctx.fillStyle = "#e8d2b4";
        ctx.fillRect(left, top, right - left, 2);
        ctx.fillStyle = "#7c5866";
        ctx.fillRect(left, top + 2, right - left, 1);

        // Paved footpath, 8px tiles
        ctx.fillStyle = "#b89486";
        ctx.fillRect(left, top + 3, right - left, 8);
        ctx.fillStyle = "#a27f74";
        const tileStart = Math.floor(left / 8) * 8;
        for (let tx = tileStart; tx < right; tx += 8) {
            ctx.fillRect(tx, top + 3, 1, 8);
        }
        ctx.fillRect(left, top + 7, right - left, 1);

        // Kerb edge into the road
        ctx.fillStyle = "#5d4a5c";
        ctx.fillRect(left, top + 11, right - left, 2);

        // Asphalt + dashed lane line
        ctx.fillStyle = "#3a2e3f";
        ctx.fillRect(left, top + 13, right - left, 40);
        ctx.fillStyle = "#e8d2b4";
        const dashStart = Math.floor(left / 24) * 24;
        for (let dx = dashStart; dx < right; dx += 24) {
            ctx.fillRect(dx, top + 18, 12, 1);
        }

        // FOR DEBUGGING:
        // Show where ground is being drawn (top-left)
        if (DEBUG) {
            console.log("camX", camX, "worldLeft", worldLeft, "startX", startX);

            ctx.fillStyle = "magenta";
            ctx.fillRect(x, y, 6, 6);
            
            // Show where the ground thinks its surface is (should align with green debug line)
            ctx.fillStyle = "cyan";
            ctx.fillRect(-10000, y + this.surfaceOffset, 20000, 1);
        }
    }
}