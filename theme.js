(() => {
    const root = document.documentElement, key = "liaTheme";
    const stored = (() => { try { return localStorage.getItem(key); } catch { return null; } })();
    root.dataset.theme = stored || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const svg = paths => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    const sun = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>');
    const moon = svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>');
    document.addEventListener("DOMContentLoaded", () => {
        const button = document.createElement("button");
        button.id = "theme-toggle"; button.type = "button";
        const sync = () => {
            const light = root.dataset.theme === "light";
            button.innerHTML = light ? moon : sun;
            button.title = button.ariaLabel = light ? "Switch to dark theme" : "Switch to light theme";
        };
        button.addEventListener("click", () => {
            root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
            try { localStorage.setItem(key, root.dataset.theme); } catch { }
            sync();
        });
        sync(); document.querySelector("header").append(button);
    });
})();
