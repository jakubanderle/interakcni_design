(() => {
    const baseUrl = new URL(
        "../../assets/www.formfactory.cz/wp-content/uploads/2026/09/",
        document.currentScript.src
    );

    class LessonInfo extends HTMLElement {

        connectedCallback() {
            const level = Number(this.getAttribute("difficulty"));

            this.innerHTML = `
                <div class="lesson-info">
                    <div>
                        <strong>Pro koho</strong><br>
                        ${this.getAttribute("audience")}
                    </div>

                    <div>
                        <strong>Délka</strong><br>
                        ${this.getAttribute("duration")}
                    </div>

                    <div>
                        <strong>Náročnost</strong><br>
                        <span class="lesson-difficulty"></span>
                    </div>

                    <div class="lesson-goal">
                        <strong>Cíl lekce</strong><br>
                        ${this.getAttribute("goal")}
                    </div>
                </div>
            `;

            const difficulty = this.querySelector(".lesson-difficulty");

            for (let i = 1; i <= 5; i++) {
                const img = document.createElement("img");

                img.src = new URL(
                    i <= level
                        ? "kettlebell.svg"
                        : "kettlebell_empty.svg",
                    baseUrl
                ).href;

                img.alt = "";
                difficulty.appendChild(img);
            }

            difficulty.setAttribute("role", "img");
            difficulty.setAttribute("aria-label", `Náročnost ${level} z 5`);
        }
    }

    customElements.define("lesson-info", LessonInfo);
})();