const page = document.body.dataset.page || "";
const links = [
  ["home", "ebony.html", "Home"],
  ["safaris", "ebony-safaris.html", "Safaris"],
  ["destinations", "ebony-destinations.html", "Destinations"],
  ["kilimanjaro", "ebony-kilimanjaro.html", "Kilimanjaro"],
  ["zanzibar", "ebony-zanzibar.html", "Zanzibar"],
  ["about", "ebony-about.html", "About"],
];
const header = document.querySelector("#site-header");
if (header && !header.children.length)
  header.innerHTML = `<div class="wrap nav-row"><a class="brand" href="ebony.html" aria-label="Ebony Safaris home"><img class="brand-logo" src="ebony-6.jpg" alt="Ebony Safaris" width="1376" height="720"><span class="brand-name"><strong>Ebony Safaris</strong><small>Tanzania Atelier</small></span></a><nav class="nav-links" id="primary-nav" aria-label="Primary">${links.map(([id, url, label]) => `<a href="${url}" ${page === id ? 'aria-current="page"' : ""}>${label}</a>`).join("")}<a class="nav-cta" href="ebony-plan-your-safari.html">Plan your safari</a></nav><button class="menu-toggle" aria-controls="primary-nav" aria-expanded="false" aria-label="Open main menu"><span class="menu-toggle-bars"><span></span><span></span><span></span></span></button></div>`;
const footer = document.querySelector("#site-footer");
if (footer && !footer.children.length)
  footer.innerHTML = `<div class="wrap footer-grid"><div><span class="eyebrow">Transformative journeys</span><h2>Go further into <em>Tanzania.</em></h2><p class="muted">Private expeditions orchestrated with quiet precision, from the untamed plains to the Serengeti and ancient Ngorongoro caldera.</p><a class="btn primary" href="ebony-plan-your-safari.html">Begin a private consultation</a></div><div><h4>Expeditions</h4><a href="ebony-safaris.html">Safari circuits</a><a href="ebony-kilimanjaro.html">Kilimanjaro</a><a href="ebony-zanzibar.html">Zanzibar</a></div><div><h4>The atelier</h4><a href="ebony-about.html">About Ebony</a><a href="ebony-destinations.html">Destinations</a><a href="ebony-plan-your-safari.html">Contact</a></div><div><h4>Concierge</h4><p class="muted">Arusha, United Republic of Tanzania</p><a href="#" data-demo="true">+255 (0) 784 735 274</a><a href="#" data-demo="true">demo@example.org</a></div></div><div class="wrap legal">© <span data-year></span> Ebony Safaris Ltd. All rights reserved.</div>`;
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
if (toggle && nav) {
  const focusable = () => [...nav.querySelectorAll("a[href]")];
  const setMenu = (open, returnFocus = false) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", `${open ? "Close" : "Open"} main menu`);
    nav.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    if (open) focusable()[0]?.focus();
    else if (returnFocus) toggle.focus();
  };
  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true", true);
  });
  nav.addEventListener("click", (e) => {
    if (e.target.matches("a")) {
      setMenu(false);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (toggle.getAttribute("aria-expanded") !== "true") return;
    if (e.key === "Escape") {
      e.preventDefault();
      setMenu(false, true);
      return;
    }
    if (e.key === "Tab") {
      const items = [toggle, ...focusable()];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  window.matchMedia("(min-width: 1101px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });
}
document
  .querySelectorAll("[data-year]")
  .forEach((el) => (el.textContent = new Date().getFullYear()));
