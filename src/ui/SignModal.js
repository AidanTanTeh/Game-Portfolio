export class SignModal {
    constructor({ pauseManager }) {
        this.pauseManager = pauseManager;

        this.modal = document.getElementById("tutorial-modal");
        this.closeBtn = document.getElementById("tutorial-close");

        // Esc is handled centrally in main.js
        this.closeBtn?.addEventListener("click", () => this.hide());
    }

    get isOpen() {
        return !!this.modal && !this.modal.classList.contains("hidden");
    }

    show() {
        if (!this.modal) return;

        this.modal.classList.remove("hidden");
        this.modal.setAttribute("aria-hidden", "false");

        this.pauseManager.setPaused(true);
        this.closeBtn?.focus();
    }

    // resume: unpause the game when closed (false when leaving the game)
    hide({ resume = true } = {}) {
        if (!this.isOpen) return;

        this.modal.classList.add("hidden");
        this.modal.setAttribute("aria-hidden", "true");

        if (resume) this.pauseManager.setPaused(false);
    }
}
