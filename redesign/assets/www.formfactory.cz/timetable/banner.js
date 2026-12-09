(() => {
  const scriptUrl = document.currentScript?.src;

  if (!scriptUrl) {
    console.error("Banner: nepodařilo se zjistit adresu souboru banner.js.");
    return;
  }

  function getLocalDate() {
    const now = new Date();

    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const parsedDate = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === value;
  }

  function isWithinDateRange(banner, today) {
    if (banner.start !== undefined) {
      if (!isValidDate(banner.start) || today < banner.start) {
        return false;
      }
    }

    if (banner.end !== undefined) {
      if (!isValidDate(banner.end) || today > banner.end) {
        return false;
      }
    }

    return true;
  }

  function insertHtmlAndRunScripts(target, html) {
    const template = document.createElement("template");
    template.innerHTML = html;

    const scripts = [...template.content.querySelectorAll("script")];

    // Přidá obsah za již vložené bannery.
    target.append(template.content);

    // Skripty vložené přes fragment se samy nespustí.
    scripts.forEach((oldScript) => {
      const newScript = document.createElement("script");

      for (const attribute of oldScript.attributes) {
        newScript.setAttribute(attribute.name, attribute.value);
      }

      newScript.textContent = oldScript.textContent;
      oldScript.replaceWith(newScript);
    });
  }

  function loadBanners() {
    // Pokud na stránce nejsou bannery, JSON se vůbec nenačte.
    if (!document.querySelector(".banner")) {
      return;
    }

    const today = getLocalDate();
    const bannerJsonUrl = new URL("banner.json", scriptUrl);
    bannerJsonUrl.searchParams.set("date", today);

    const hostname = window.location.hostname.toLowerCase();
    const domain = hostname.split(".")[0];

    fetch(bannerJsonUrl, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        return response.json();
      })
      .then((banners) => {
        if (!Array.isArray(banners)) {
          throw new Error("Soubor banner.json musí obsahovat pole bannerů.");
        }

        banners
          .filter(
            (banner) =>
              (banner.domain === "all" || banner.domain === domain) &&
              isWithinDateRange(banner, today)
          )
          .forEach((banner) => {
            if (
              typeof banner.position !== "string" ||
              !/^[a-zA-Z0-9_-]+$/.test(banner.position)
            ) {
              return;
            }

            const targets = [...document.querySelectorAll(".banner")]
              .filter((element) => element.classList.contains(banner.position));

            targets.forEach((target) => {
              insertHtmlAndRunScripts(target, banner.html);
            });
          });
      })
      .catch((error) => {
        console.error("Banner: bannery se nepodařilo načíst.", error);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadBanners, { once: true });
  } else {
    loadBanners();
  }
})();