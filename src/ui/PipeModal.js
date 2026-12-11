import { events } from "../Events";

// Shown after the hero drops into the pipe at the end of the level.
export class PipeModal {
    constructor({ pauseManager }) {
        this.pauseManager = pauseManager;
        this.modal = document.getElementById("pipe-modal");
        this.aboutBtn = document.getElementById("pipe-about");
        this.restartBtn = document.getElementById("pipe-restart");

        this.aboutBtn?.addEventListener("click", () => {
            this.hide();
            events.emit("EXIT_GAME", { scrollTo: "#about" });
        });

        this.restartBtn?.addEventListener("click", () => {
            this.hide();
            events.emit("RESTART_GAME");
        });
    }

    get isOpen() {
        return !!this.modal && !this.modal.classList.contains("hidden");
    }

    show() {
        if (!this.modal) return;

        this.modal.classList.remove("hidden");
        this.modal.setAttribute("aria-hidden", "false");
        this.pauseManager.setPaused(true);
        this.aboutBtn?.focus();
    }

    hide() {
        if (!this.modal) return;

        this.modal.classList.add("hidden");
        this.modal.setAttribute("aria-hidden", "true");
    }
}
