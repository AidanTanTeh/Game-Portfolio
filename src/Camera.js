import { GameObject } from "./GameObject";
import { events } from "./Events";
import { Vector2 } from "./Vector2";

export class Camera extends GameObject {
    constructor() {
        super({});

        const follow = heroPosition => {

            // Create a new position based on the hero's position
            const personHalf = 0;
            const canvasWidth = 320;
            const canvasHeight = 180;
            const halfWidth = -personHalf + canvasWidth / 2;
            const halfHeight = -personHalf + canvasHeight / 2;

            this.position = new Vector2(
                Math.round(-heroPosition.x + halfWidth),
                0 // y set to zero to prevent camera moving when hero jumps
                // -heroPosition.y + halfHeight,
            );
        };

        events.on("HERO_POSITION", this, follow);
        // Idle "tour" camera used behind the portfolio hero (no gameplay triggers)
        events.on("TOUR_POSITION", this, follow);
    }
}