const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const setLang = (lang) => {
  const next = lang === "th" ? "th" : "en";
  document.documentElement.dataset.lang = next;
  document.documentElement.lang = next;
  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === next));
  });
  try {
    localStorage.setItem("leh-lang", next);
  } catch (err) {
    /* keep the choice for this visit */
  }
  if (window.LehSeo) window.LehSeo.apply();
};

document.querySelectorAll("[data-set-lang]").forEach((btn) => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});

try {
  const saved = localStorage.getItem("leh-lang");
  if (saved === "en" || saved === "th") setLang(saved);
} catch (err) {
  /* start in English */
}

const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");

if (toggle && nav) {
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    document.querySelector(".site-header").classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    const menuLabel = toggle.querySelector(".nav-toggle-label");
    menuLabel.querySelector(".en").textContent = open ? "Close" : "Menu";
    menuLabel.querySelector(".th").textContent = open ? "ปิด" : "เมนู";
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
}
