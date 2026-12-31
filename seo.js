/* Language switch, cookie consent, contact tracking, and floating buttons.
   English pages live at the root and Thai pages under /th/. */

(function () {
  const isThai = () => document.documentElement.dataset.lang === "th";

  try {
    localStorage.removeItem("leh-lang");
  } catch (err) {
    /* storage is off */
  }

  // Carries the reader's place and form entries across a language switch.
  const CARRY_KEY = "leh-carry";
  let carried = null;
  try {
    carried = JSON.parse(sessionStorage.getItem(CARRY_KEY) || "null");
    sessionStorage.removeItem(CARRY_KEY);
    if (carried && carried.to !== location.pathname) carried = null;
  } catch (err) {
    carried = null;
  }

  const readFields = () =>
    [...document.querySelectorAll("main form input, main form textarea")].map((field) =>
      field.type === "radio" || field.type === "checkbox" ? field.checked : field.value
    );

  const restoreFields = () => {
    if (!carried || !carried.fields.length) return;
    const fields = [...document.querySelectorAll("main form input, main form textarea")];
    if (fields.length !== carried.fields.length) return;
    fields.forEach((field, i) => {
      if (field.type === "radio" || field.type === "checkbox") field.checked = carried.fields[i];
      else field.value = carried.fields[i];
    });
  };

  const sectionsNow = () => [...document.querySelectorAll("main section[id]")];

  const placeNow = () => {
    if (window.scrollY < 1) return null;
    const section = sectionsNow().filter((s) => s.getBoundingClientRect().top <= window.innerHeight / 3).pop();
    if (!section) return null;
    const box = section.getBoundingClientRect();
    return { id: section.id, share: -box.top / box.height };
  };

  const restorePlace = () => {
    const place = carried && carried.place;
    const section = place && document.getElementById(place.id);
    if (!section) return;
    const box = section.getBoundingClientRect();
    const top = Math.max(0, window.scrollY + box.top + box.height * place.share);
    if (window.LehScroll) window.LehScroll.to(top, true);
    else window.scrollTo({ top, behavior: "instant" });
  };

  const watchSwitch = () => {
    document.querySelectorAll("a[data-set-lang]").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (link.hasAttribute("aria-current")) {
          event.preventDefault();
          return;
        }
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        try {
          const to = new URL(link.href).pathname;
          sessionStorage.setItem(CARRY_KEY, JSON.stringify({ to, place: placeNow(), fields: readFields() }));
        } catch (err) {
          /* the other language opens at the top */
        }
      });
    });
  };

  const apply = () => {
    document.querySelectorAll("[data-label-en]").forEach((node) => {
      node.setAttribute("aria-label", isThai() ? node.dataset.labelTh : node.dataset.labelEn);
    });

    const cta = document.querySelector(".cta-float");
    if (cta) cta.href = ctaHref();
    document.querySelectorAll(".notice-bar a").forEach((a) => (a.href = isThai() ? "/th/privacy.html" : "/privacy.html"));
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
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (window.LehScroll) window.LehScroll.to(0, reduce);
      else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      history.replaceState(null, "", `${location.pathname}#top`);
    });
  };

  const CTA_WHATSAPP = "66826356266";

  function ctaHref() {
    const text = isThai()
      ? "สวัสดีอิศรา — Leh Spirit อยากสอบถามเรื่องการเดินทางไปลาดักข์ครับ/ค่ะ"
      : "Hello Isara — Leh Spirit. I'd like to ask about a journey to Ladakh.";
    return `https://wa.me/${CTA_WHATSAPP}?text=${encodeURIComponent(text)}`;
  }

  const showCta = () => {
    const link = document.createElement("a");
    link.className = "cta-float";
    link.target = "_blank";
    link.rel = "noopener";
    link.href = ctaHref();
    link.dataset.labelEn = "Ask Isara on WhatsApp";
    link.dataset.labelTh = "ถามอิศราทาง WhatsApp";
    link.setAttribute("aria-label", isThai() ? link.dataset.labelTh : link.dataset.labelEn);
    link.innerHTML = `
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41Z"/></svg>
      <span class="cta-text"><span class="en">Ask Isara</span><span class="th">ถามอิศรา</span></span>`;
    document.body.append(link);
  };

  const CONTACTS = {
    "919596824268": "Tashi",
    "918899114489": "Tengeleck",
    "66826356266": "Isara",
  };

  const track = (event, params) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
  };

  const watchContacts = () => {
    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="https://wa.me/"], a[href^="tel:"]');
      if (!link) return;
      const match = link.getAttribute("href").match(/^(?:https:\/\/wa\.me\/|tel:)\+?([\d\s-]+)/);
      const number = match ? match[1].replace(/\D/g, "") : "";
      const section = link.closest("section[id]");
      const where = link.classList.contains("cta-float")
        ? "floating_button"
        : link.closest("#whatsapp-links")
          ? "request_form"
          : section
            ? section.id
            : document.body.dataset.page || "page";
      track(link.href.startsWith("tel:") ? "phone_click" : "whatsapp_click", {
        contact_name: CONTACTS[number] || "other",
        link_location: where,
        page_type: document.body.dataset.page || "page",
      });
    });
  };

  window.LehTrack = track;

  const CONSENT_KEY = "leh-consent";

  const setConsent = (choice) => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch (err) {
      /* the choice holds for this page view */
    }
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", { analytics_storage: choice });
    }
  };

  const showNotice = (force) => {
    if (document.querySelector(".notice-bar")) return;
    if (!force) {
      try {
        if (localStorage.getItem(CONSENT_KEY) || sessionStorage.getItem(CONSENT_KEY)) return;
      } catch (err) {
        return;
      }
    }
    const bar = document.createElement("aside");
    bar.className = "notice-bar";
    bar.setAttribute("aria-label", "Cookies");
    bar.innerHTML = `
      <p>
        <span class="en">May we use Google Analytics cookies to see which pages help people? Nothing is set unless you allow it. <a href="/privacy.html">Privacy policy</a></span>
        <span class="th">ขออนุญาตใช้คุกกี้ Google Analytics เพื่อดูว่าหน้าไหนมีประโยชน์ ถ้าคุณไม่อนุญาต จะไม่มีคุกกี้นี้ <a href="/privacy.html">นโยบายความเป็นส่วนตัว</a></span>
      </p>
      <div class="notice-actions">
        <button type="button" class="btn btn-line notice-no"><span class="en">Decline</span><span class="th">ไม่อนุญาต</span></button>
        <button type="button" class="btn btn-fill notice-ok"><span class="en">Accept</span><span class="th">อนุญาต</span></button>
      </div>
      <button type="button" class="notice-close" data-label-en="Close" data-label-th="ปิด"><span aria-hidden="true">×</span></button>`;
    const close = bar.querySelector(".notice-close");
    close.setAttribute("aria-label", isThai() ? close.dataset.labelTh : close.dataset.labelEn);
    if (isThai()) {
      bar.setAttribute("aria-label", "คุกกี้");
      bar.querySelectorAll("a").forEach((a) => (a.href = "/th/privacy.html"));
    }
    bar.querySelector(".notice-ok").addEventListener("click", () => {
      setConsent("granted");
      bar.remove();
    });
    bar.querySelector(".notice-no").addEventListener("click", () => {
      setConsent("denied");
      bar.remove();
    });
    close.addEventListener("click", () => {
      try {
        sessionStorage.setItem(CONSENT_KEY, "later");
      } catch (err) {
        /* hide for this page view */
      }
      bar.remove();
    });
    document.body.append(bar);
  };

  const watchSettings = () => {
    document.querySelectorAll("[data-cookie-settings]").forEach((button) => {
      button.addEventListener("click", () => showNotice(true));
    });
  };

  window.LehSeo = { apply, restoreFields, restorePlace };
  const start = () => {
    apply();
    watchSwitch();
    watchTop();
    showCta();
    const loaded = new Promise((done) => {
      if (document.readyState === "complete") done();
      else window.addEventListener("load", done, { once: true });
    }).then(() => (document.fonts ? document.fonts.ready : null));
    Promise.race([loaded, new Promise((done) => setTimeout(done, 4000))]).then(() => showNotice());
    watchSettings();
    watchContacts();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
