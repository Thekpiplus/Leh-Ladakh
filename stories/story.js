/* The 404 page serves both languages and switches in place. */
const isThai = () => document.documentElement.dataset.lang === "th";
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
