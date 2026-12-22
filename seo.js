/* Updates titles and social tags when the language changes.
   Page copy, links, and structured data live in the HTML. */

(function () {
  const isThai = () => document.documentElement.dataset.lang === "th";

  const setContent = (selector, value) => {
    const node = document.head.querySelector(selector);
    if (node && value) node.setAttribute("content", value);
  };

  const apply = () => {
    const title = document.querySelector("title");
    if (title && title.dataset.titleEn) {
      document.title = isThai() ? title.dataset.titleTh : title.dataset.titleEn;
    }

    const description = document.querySelector('meta[name="description"]');
    if (description && description.dataset.en) {
      const text = isThai() ? description.dataset.th : description.dataset.en;
      description.setAttribute("content", text);
      setContent('meta[property="og:description"]', text);
      setContent('meta[name="twitter:description"]', text);
    }

    const keywords = document.querySelector('meta[name="keywords"]');
    if (keywords && keywords.dataset.en) {
      keywords.setAttribute("content", isThai() ? keywords.dataset.th : keywords.dataset.en);
    }

    document.querySelectorAll("img[data-alt-en]").forEach((img) => {
      img.alt = isThai() ? img.dataset.altTh : img.dataset.altEn;
    });

    document.querySelectorAll("[data-label-en]").forEach((node) => {
      node.setAttribute("aria-label", isThai() ? node.dataset.labelTh : node.dataset.labelEn);
    });

    setContent('meta[property="og:title"]', document.title);
    setContent('meta[name="twitter:title"]', document.title);
    setContent('meta[property="og:locale"]', isThai() ? "th_TH" : "en_US");
  };

  const watchTop = () => {
    const link = document.querySelector(".to-top");
    if (!link) return;
    const sync = () => {
      const long = document.documentElement.scrollHeight > window.innerHeight + 240;
      link.classList.toggle("is-on", long && window.scrollY > 480);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      window.scrollTo({ top: 0, behavior: motion });
      history.replaceState(null, "", `${location.pathname}#top`);
    });
  };

  const NOTICE_KEY = "leh-notice";

  const showNotice = () => {
    try {
      if (localStorage.getItem(NOTICE_KEY) || sessionStorage.getItem(NOTICE_KEY)) return;
    } catch (err) {
      return;
    }
    const bar = document.createElement("aside");
    bar.className = "notice-bar";
    bar.setAttribute("aria-label", "Privacy");
    bar.innerHTML = `
      <p>
        <span class="en">No tracking cookies here. We only remember your language on this device. <a href="/privacy.html">Privacy policy</a></span>
        <span class="th">เว็บนี้ไม่มีคุกกี้ติดตาม เราจำแค่ภาษาที่คุณเลือกไว้บนอุปกรณ์นี้ <a href="/privacy.html">นโยบายความเป็นส่วนตัว</a></span>
      </p>
      <button type="button" class="btn btn-fill notice-ok"><span class="en">OK</span><span class="th">ตกลง</span></button>
      <button type="button" class="notice-close" aria-label="Close" data-label-en="Close" data-label-th="ปิด"><span aria-hidden="true">×</span></button>`;
    const close = bar.querySelector(".notice-close");
    close.setAttribute("aria-label", isThai() ? close.dataset.labelTh : close.dataset.labelEn);
    const dismiss = (storage) => {
      try {
        storage.setItem(NOTICE_KEY, "1");
      } catch (err) {
        /* hide for this page view */
      }
      bar.remove();
    };
    bar.querySelector(".notice-ok").addEventListener("click", () => dismiss(localStorage));
    close.addEventListener("click", () => dismiss(sessionStorage));
    document.body.append(bar);
  };

  window.LehSeo = { apply };
  const start = () => {
    apply();
    watchTop();
    showNotice();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
