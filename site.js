/* Shared page chrome: year, homepage header, and the menu. */
(function () {
  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const isThai = () => document.documentElement.dataset.lang === "th";
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  const home = document.body.dataset.page === "home";

  if (header && home) {
    const setHeader = () => {
      header.classList.toggle("is-solid", window.scrollY > 24);
    };
    setHeader();
    window.addEventListener("scroll", setHeader, { passive: true });
  }

  if (!header || !toggle || !nav) return;

  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    header.classList.toggle("is-open", open);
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

  if (!home) return;

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  const sections = [...nav.querySelectorAll('a[href^="#"]')]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        nav.querySelectorAll('a[href^="#"]').forEach((link) => {
          if (link.getAttribute("href") === `#${entry.target.id}`) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
  );
  sections.forEach((section) => spy.observe(section));
})();
