const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const isThai = () => document.documentElement.dataset.lang === "th";

// The 404 page serves both languages and switches in place.
const switchers = document.querySelectorAll("button[data-set-lang]");

const setLang = (lang) => {
  const next = lang === "th" ? "th" : "en";
  const prefix = next === "th" ? "/th" : "";
  document.documentElement.dataset.lang = next;
  document.documentElement.lang = next;
  switchers.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === next));
  });
  const title = document.querySelector("title");
  document.title = next === "th" ? title.dataset.titleTh : title.dataset.titleEn;
  document.querySelectorAll('a[href^="/"]').forEach((link) => {
    link.setAttribute("href", prefix + link.getAttribute("href").replace(/^\/th(?=\/)/, ""));
  });
  if (window.LehSeo) window.LehSeo.apply();
};

if (switchers.length) {
  switchers.forEach((btn) => btn.addEventListener("click", () => setLang(btn.dataset.setLang)));
  if (isThai()) setLang("th");
}

const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");

if (toggle && nav) {
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    document.querySelector(".site-header").classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    const menuLabel = toggle.querySelector(".nav-toggle-label");
    menuLabel.textContent = isThai() ? (open ? "ปิด" : "เมนู") : open ? "Close" : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
    if (window.LehScroll) {
      if (open) window.LehScroll.lock();
      else window.LehScroll.unlock();
    }
  };

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
}
