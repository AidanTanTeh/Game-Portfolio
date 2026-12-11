import { EXPERIENCE, LINKS, PORTFOLIO_SECTIONS, PROJECTS } from "../portfolioSections";

// Renders the portfolio page from portfolioSections.js and keeps the
// "found in game" counters and badges in sync with the game.
export class PortfolioSummary {
    constructor({ onPlay } = {}) {
        this.onPlay = onPlay;
        this.byId = new Map(PORTFOLIO_SECTIONS.map((s) => [s.id, s]));
        this.found = new Set();

        this.renderAbout();
        this.renderProjects();
        this.renderExperience();
        this.wireLinks();
        this.wirePlayButtons();
        this.wireSecret();
        this.updateFound();
    }

    siteText(id) {
        const s = this.byId.get(id);
        return s ? (s.site ?? s.content) : "";
    }

    renderAbout() {
        const set = (elId, id) => {
            const el = document.getElementById(elId);
            if (el) el.textContent = this.siteText(id);
        };
        set("p-about-text", "about");
        set("p-hobbies-text", "hobbies");
        set("p-games-text", "games");
    }

    renderProjects() {
        const grid = document.getElementById("projects-grid");
        if (!grid) return;
        grid.innerHTML = "";

        for (const p of PROJECTS) {
            const card = document.createElement("article");
            card.className = "project-card" + (p.featured ? " project-card--featured" : "");

            const kind = document.createElement("p");
            kind.className = "project-kind";
            kind.textContent = p.date ? `${p.kind}, ${p.date}` : p.kind;

            const title = document.createElement("h3");
            title.textContent = p.title;

            const desc = document.createElement("p");
            desc.textContent = p.description;

            card.append(kind, title, desc);

            if (p.tags?.length) {
                const tags = document.createElement("ul");
                tags.className = "tags";
                tags.setAttribute("aria-label", "Built with");
                for (const t of p.tags) {
                    const li = document.createElement("li");
                    li.textContent = t;
                    tags.appendChild(li);
                }
                card.appendChild(tags);
            }

            if (p.play || p.links?.length) {
                const actions = document.createElement("div");
                actions.className = "project-actions";

                if (p.play) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "px-btn px-btn--gold px-btn--small";
                    btn.dataset.play = "";
                    btn.textContent = "▶ Play it";
                    actions.appendChild(btn);
                }

                for (const l of p.links ?? []) {
                    const a = document.createElement("a");
                    a.className = "px-btn px-btn--small";
                    a.href = l.href;
                    a.target = "_blank";
                    a.rel = "noopener";
                    a.textContent = l.label;
                    actions.appendChild(a);
                }

                card.appendChild(actions);
            }

            grid.appendChild(card);
        }
    }

    renderExperience() {
        const list = document.getElementById("experience-list");
        if (!list) return;
        list.innerHTML = "";

        for (const job of EXPERIENCE) {
            const item = document.createElement("article");
            item.className = "job";

            const head = document.createElement("div");
            head.className = "job-head";

            const title = document.createElement("h3");
            title.textContent = `${job.role}, ${job.org}`;

            const dates = document.createElement("p");
            dates.className = "job-dates";
            dates.textContent = job.dates;

            head.append(title, dates);

            const ul = document.createElement("ul");
            for (const point of job.points) {
                const li = document.createElement("li");
                li.textContent = point;
                ul.appendChild(li);
            }

            item.append(head, ul);
            list.appendChild(item);
        }
    }

    wireLinks() {
        const hrefs = {
            email: `mailto:${LINKS.email}`,
            linkedin: LINKS.linkedin,
            github: LINKS.github,
        };
        document.querySelectorAll("[data-link]").forEach((a) => {
            const key = a.dataset.link;
            if (hrefs[key]) a.href = hrefs[key];
            if (a.dataset.linkText === "email") a.textContent = LINKS.email;
        });
    }

    wirePlayButtons() {
        document.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-play]");
            if (btn) this.onPlay?.();
        });
    }

    wireSecret() {
        const screen = document.getElementById("secret-screen");
        const open = document.getElementById("btn-secret");
        const back = document.getElementById("secret-back");
        if (!screen) return;

        const setOpen = (v) => {
            screen.classList.toggle("hidden", !v);
            screen.setAttribute("aria-hidden", String(!v));
        };
        open?.addEventListener("click", () => setOpen(true));
        back?.addEventListener("click", () => setOpen(false));
        this.closeSecret = () => setOpen(false);
        this.isSecretOpen = () => !screen.classList.contains("hidden");
    }

    markFound(id) {
        if (!this.byId.has(id) || this.found.has(id)) return;
        this.found.add(id);
        this.updateFound();
    }

    updateFound() {
        const total = PORTFOLIO_SECTIONS.length;
        document.querySelectorAll("[data-found-count]").forEach((el) => (el.textContent = this.found.size));
        document.querySelectorAll("[data-found-total]").forEach((el) => (el.textContent = total));
        document.querySelectorAll(".found-counter").forEach((el) => el.classList.toggle("has-found", this.found.size > 0));

        document.querySelectorAll("[data-found-id]").forEach((el) => {
            const badge = el.querySelector(":scope > .found-badge");
            if (badge) badge.hidden = !this.found.has(el.dataset.foundId);
        });
    }
}
