document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("li.lang-version-en").forEach(language => {
        const menu = language.closest("li.is-style-three-dots");

        if (!menu) return;

        const label = language.querySelector(
            ".wp-block-navigation-item__label"
        );

        const flag = label.querySelector("img");

        label.replaceChildren(flag);

        const link = language.querySelector("a");

        link.removeAttribute("data-original-href");
        link.setAttribute("href", "#");

        link.setAttribute("aria-label", "Switch to English");
        link.title = "Switch to English";

        link.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            alert("Našli jste přepínač jazyka!");
        });

        menu.before(language);

        const search = document.createElement("li");

        search.className =
            "wp-block-navigation-item navigation-search";

        search.innerHTML = `
            <button type="button" aria-label="Vyhledávání"
                    title="Vyhledávání"
                    onclick="alert('Našli jste vyhledávání!')">
                <svg width="22" height="22"
                     viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="2"
                     stroke-linecap="round"
                     aria-hidden="true">
                    <circle cx="10.5" cy="10.5" r="6.5"/>
                    <path d="M16 16L21 21"/>
                </svg>
            </button>
        `;

        const group = document.createElement("li");
        group.className = "navigation-tools";

        const items = document.createElement("ul");
        group.appendChild(items);

        menu.before(group);
        items.append(search, language, menu);
    });
});